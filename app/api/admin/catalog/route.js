import { NextResponse } from "next/server";
import { forbidden, fromOurSite, readJson } from "@/lib/security";
import { getAdmin } from "@/lib/admin/auth";
import { readCatalog, writeCatalog, storageMode, setupInfo, ConflictError, REPO, BRANCH } from "@/lib/admin/store";
import { cleanCatalog, cleanFiles } from "@/lib/admin/validate";

export const dynamic = "force-dynamic";

const deny = () => NextResponse.json({ ok: false, error: "Please log in again." }, { status: 401 });

export async function GET() {
  const admin = await getAdmin();
  if (!admin) return deny();
  try {
    const { catalog, version } = await readCatalog();
    return NextResponse.json({ ok: true, catalog, version, mode: storageMode(), repo: REPO, branch: BRANCH, admin, setup: setupInfo() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 500 });
  }
}

export async function PUT(req) {
  if (!fromOurSite(req)) return forbidden();
  const admin = await getAdmin();
  if (!admin) return deny();
  try {
    const body = await readJson(req, 4_500_000);
    const catalog = cleanCatalog(body.catalog);
    const files = cleanFiles(body.files);
    const { version } = await writeCatalog(catalog, body.version, files, admin);
    return NextResponse.json({ ok: true, version, catalog, mode: storageMode() });
  } catch (e) {
    if (e instanceof ConflictError) {
      return NextResponse.json({ ok: false, conflict: true, error: "Someone else saved changes a moment ago. Reload to get the latest version." }, { status: 409 });
    }
    return NextResponse.json({ ok: false, error: e.message || "Could not save." }, { status: 400 });
  }
}
