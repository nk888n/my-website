import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const OWNER = "nk888n";
const REPO = "my-website";
const BRANCH = "main";
const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export async function POST(request) {
  if (!process.env.ADMIN_PIN || request.headers.get("x-admin-pin") !== process.env.ADMIN_PIN) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "GitHub uploader is not configured." }, { status: 500 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    const requestedName = String(form.get("filename") || file?.name || "");
    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "Choose an image file." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Only JPG, PNG, WEBP, and AVIF images are allowed." }, { status: 415 });
    }
    if (file.size < 1 || file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be smaller than 8 MB." }, { status: 413 });
    }

    const extension = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" })[file.type];
    const safeName = requestedName
      .split(/[\\/]/).pop()
      .normalize("NFKD")
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^[-.]+|[-.]+$/g, "")
      .replace(/\.(jpe?g|png|webp|avif)$/i, "");
    if (!safeName) return NextResponse.json({ error: "Invalid image filename." }, { status: 400 });

    const path = `public/services/${safeName}.${extension}`;
    const apiUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${path}`;
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    };

    const existing = await fetch(`${apiUrl}?ref=${BRANCH}`, { headers });
    let sha;
    if (existing.ok) {
      const current = await existing.json();
      sha = current.sha;
    } else if (existing.status !== 404) {
      const detail = await existing.text();
      console.error("GitHub lookup failed", existing.status, detail);
      return NextResponse.json({ error: "Could not check the existing image in GitHub." }, { status: 502 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const payload = {
      message: `Upload image: ${safeName}.${extension}`,
      content: bytes.toString("base64"),
      branch: BRANCH,
      ...(sha ? { sha } : {})
    };
    const uploaded = await fetch(apiUrl, { method: "PUT", headers, body: JSON.stringify(payload) });
    const result = await uploaded.json();
    if (!uploaded.ok) {
      console.error("GitHub upload failed", uploaded.status, result);
      return NextResponse.json({ error: "GitHub could not save the image." }, { status: 502 });
    }

    return NextResponse.json({
      success: true,
      path,
      url: `/${path.replace(/^public\//, "")}`,
      commit: result.commit?.sha || null
    });
  } catch (error) {
    console.error("Image upload failed", error);
    return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
  }
}
