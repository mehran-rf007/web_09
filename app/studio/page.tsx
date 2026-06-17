"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabaseClient";
import UploadDropzone from "@/components/UploadDropzone";
import ModelGallery from "@/components/ModelGallery";
import StyleSelector from "@/components/StyleSelector";

type Style = "studio" | "editorial" | "lifestyle";
type Quality = "standard" | "pro";
type Category = "bag" | "shoe" | "clothing" | "accessory" | "generic";

export default function StudioPage() {
  const supabase = createClient();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
      setAuthReady(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function logout() {
    await supabase.auth.signOut();
    setUserEmail(null);
  }

  const [productPath, setProductPath] = useState<string | null>(null);
  const [productPreview, setProductPreview] = useState<string | null>(null);
  const [modelId, setModelId] = useState<string>();
  const [style, setStyle] = useState<Style>("studio");
  const [quality, setQuality] = useState<Quality>("standard");
  const [category, setCategory] = useState<Category>("shoe");
  const [notes, setNotes] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    if (!productPath) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          productPath,
          category,
          style,
          quality,
          presetModelId: modelId,
          userNotes: notes,
        }),
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(
          [data.error, data.detail].filter(Boolean).join(" — ") || "خطا در تولید",
        );
      setResult(`data:image/png;base64,${data.imageBase64}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">ساخت عکس ژورنالی</h1>
        {authReady &&
          (userEmail ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-neutral-600">{userEmail}</span>
              <button onClick={logout} className="rounded-lg bg-neutral-200 px-3 py-1">
                خروج
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-lg bg-neutral-900 px-4 py-1 text-sm text-white"
            >
              ورود
            </Link>
          ))}
      </div>

      {authReady && !userEmail && (
        <p className="rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
          برای ساخت عکس باید وارد شوی.{" "}
          <Link href="/login" className="underline">
            ورود / ثبت‌نام
          </Link>
        </p>
      )}

      <section className="space-y-3">
        <h2 className="font-semibold">۱) آپلود محصول</h2>
        <UploadDropzone
          onUploaded={({ productPath, previewBase64 }) => {
            setProductPath(productPath);
            setProductPreview(`data:image/png;base64,${previewBase64}`);
          }}
        />
        {productPreview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={productPreview} alt="محصول" className="h-40 rounded-lg object-contain" />
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">۲) انتخاب مدل آماده</h2>
        <ModelGallery selectedId={modelId} onSelect={setModelId} />
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">۳) سبک و کیفیت</h2>
        <StyleSelector value={style} onChange={setStyle} />
        <div className="flex gap-2">
          <button
            onClick={() => setQuality("standard")}
            className={`rounded-lg px-4 py-2 text-sm ${quality === "standard" ? "bg-neutral-900 text-white" : "bg-neutral-200"}`}
          >
            درافت (۱ کردیت)
          </button>
          <button
            onClick={() => setQuality("pro")}
            className={`rounded-lg px-4 py-2 text-sm ${quality === "pro" ? "bg-neutral-900 text-white" : "bg-neutral-200"}`}
          >
            HD نهایی (۳ کردیت)
          </button>
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="shoe">کفش</option>
          <option value="bag">کیف</option>
          <option value="clothing">لباس</option>
          <option value="accessory">اکسسوری</option>
          <option value="generic">سایر</option>
        </select>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="توضیح دلخواه (مثلاً: نور گرم، پس‌زمینه بژ)"
          className="w-full rounded-lg border px-3 py-2 text-sm"
          rows={2}
        />
      </section>

      <button
        onClick={generate}
        disabled={!productPath || busy}
        className="rounded-xl bg-neutral-900 px-6 py-3 text-white font-medium disabled:opacity-40"
      >
        {busy ? "در حال ساخت…" : "ساخت عکس"}
      </button>

      {error && <p className="text-red-600">{error}</p>}
      {result && (
        <section className="space-y-2">
          <h2 className="font-semibold">نتیجه</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result} alt="خروجی" className="rounded-xl" />
        </section>
      )}
    </main>
  );
}
