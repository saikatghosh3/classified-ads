"use client";

import React, { useActionState, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { submitAd } from "../app/post-ad/actions.js";
import RichTextEditor from "../components/RichTextEditor.jsx";

export default function PostAdPage({ city, state, categories = [] }) {
  const authUser = useSelector((state) => state.auth.user);

  const [actionState, formAction, pending] = useActionState(submitAd, {});

  const selectedLocation = city && state ? `${city}, ${state}` : "";

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [captchaKey, setCaptchaKey] = useState(0);
  const [imagePreview, setImagePreview] = useState("");
  const [imageName, setImageName] = useState("");
  const fileInputRef = useRef(null);

  const subcategories = selectedCategory
    ? categories.find((cat) => cat.slug === selectedCategory)?.subcategories || []
    : [];

  const handleCategoryChange = (event) => {
    const value = event.target.value;
    setSelectedCategory(value);
    setSelectedSubcategory("");
  };

  const handleSubcategoryChange = (event) => {
    setSelectedSubcategory(event.target.value);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    setImageName(file?.name || "");
    setImagePreview((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return file ? URL.createObjectURL(file) : "";
    });
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview("");
    setImageName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const inputStyle = {
    border: "1px solid var(--border-primary)",
    backgroundColor: "var(--bg-input)",
    color: "var(--text-input)"
  };

  const inputFocusHandler = (e) => { e.target.style.borderColor = "var(--text-page-faint)"; };
  const inputBlurHandler = (e) => { e.target.style.borderColor = "var(--border-primary)"; };

  const error = actionState?.error;

  return (
    <main className="w-[1140px] mx-auto max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden" style={{ paddingTop: '24px', paddingBottom: '40px', fontFamily: 'Verdana, Geneva, sans-serif' }}>
      <form action={formAction}>
      <div className="flex justify-between items-end mb-4">
        <h1 className="text-[26px] font-normal m-0" style={{ color: "var(--text-page)" }}>Create your free ad...</h1>
        <span className="hidden md:inline-block text-[12px] pb-1" style={{ color: "var(--text-label)" }}>
          Need help? Check out our quick <a href="#" className="underline font-normal" style={{ color: "var(--color-link)" }}>Tutorial Video</a> on &quot;How to Post an Ad&quot;
        </span>
      </div>

      {error && (
        <div className="mb-4 px-4 py-2.5 rounded-sm text-[13px]" style={{ border: "1px solid var(--border-error)", backgroundColor: "var(--bg-error)", color: "var(--text-error)" }}>
          {error}
        </div>
      )}

      <div className="px-4 md:px-[25px] pt-[25px] pb-[25px] mb-6" style={{ backgroundColor: "var(--bg-page-subtle)", border: "1px solid var(--border-light)" }}>
        <div className="mb-6">
          <label className="block text-[11px] font-bold uppercase mb-[6px]" style={{ color: "var(--text-page-dim)" }}>CATEGORY:</label>
          <div className="flex flex-col gap-4 md:flex-row md:gap-[15px]">
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              name="category"
              className="w-full md:w-[310px] h-[34px] px-2 text-[13px] shadow-sm outline-none dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
              style={inputStyle}
            >
              <option value="">Select a Category</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            <select
              value={selectedSubcategory}
              onChange={handleSubcategoryChange}
              name="sub"
              disabled={!selectedCategory}
              className="w-full md:w-[310px] h-[34px] text-[13px] px-2 outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ ...inputStyle, borderColor: "var(--color-orange)", boxShadow: "0 0 3px rgba(232,157,83,0.6)" }}
            >
              <option value="">Select a Subcategory</option>
              {subcategories.map((sub) => (
                <option key={sub.slug} value={sub.slug}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase mb-[6px]" style={{ color: "var(--text-page-dim)" }}>LOCATION:</label>
          <div className="text-[13px]" style={{ color: "var(--color-link)" }}>
            {selectedLocation || 'San Marcos'} <span className="cursor-pointer ml-1 font-sans" style={{ color: "var(--text-page-dim)" }}>X</span>
          </div>
        </div>
      </div>

      {selectedCategory && selectedSubcategory && (
        <div className="mb-12 font-[Arial,Helvetica,sans-serif]">
          <div className="mb-4">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>Ad title</label>
            <input type="text" name="title" required className="w-full md:w-[400px] h-[28px] px-2 text-[13px] outline-none" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
          </div>

          <div className="mb-4">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>
              {selectedCategory === 'jobs' ? 'Compensation' : 'Asking price'}
            </label>
            <input type="text" name="price" className="w-full md:w-[200px] h-[28px] px-2 text-[13px] outline-none" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-1 mb-1">
              <label className="block text-[12px]" style={{ color: "var(--text-page-muted)" }}>Description</label>
              <span className="w-3 h-3 text-[10px] flex items-center justify-center font-bold cursor-pointer rounded-[2px] leading-none pb-[1px]" style={{ border: "1px solid var(--text-footer)", color: "var(--text-footer)" }}>?</span>
            </div>
            <RichTextEditor name="description" />
          </div>

          <div className="mb-4">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>Your name</label>
            <input type="text" name="contactName" required defaultValue={authUser?.name || ""} className="w-full md:w-[400px] h-[28px] px-2 text-[13px] outline-none" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
          </div>

          <div className="mb-4">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>Email</label>
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <input type="email" name="email" required defaultValue={authUser?.email || ""} className="w-full md:w-[400px] h-[28px] px-2 text-[13px] outline-none" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
              <span className="text-[11px]" style={{ color: "var(--text-page-dim)" }}>Your address is private</span>
              <span className="w-3 h-3 text-[10px] flex items-center justify-center font-bold cursor-pointer rounded-[2px] leading-none pb-[1px]" style={{ border: "1px solid var(--text-footer)", color: "var(--text-footer)" }}>?</span>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>Email again</label>
            <input type="email" name="emailConfirm" required defaultValue={authUser?.email || ""} className="w-full md:w-[400px] h-[28px] px-2 text-[13px] outline-none" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
          </div>

          <div className="mb-4">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>Phone</label>
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <input type="tel" name="phone" className="w-full md:w-[300px] h-[28px] px-2 text-[13px] outline-none" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
              <label className="flex items-center gap-1 text-[11px] cursor-pointer" style={{ color: "var(--text-page-dim)" }}>
                <input type="checkbox" name="keepPhonePrivate" defaultChecked />
                Keep phone private
              </label>
              <span className="w-3 h-3 text-[10px] flex items-center justify-center font-bold cursor-pointer rounded-[2px] leading-none pb-[1px]" style={{ border: "1px solid var(--text-footer)", color: "var(--text-footer)" }}>?</span>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>City, town, or neighborhood</label>
            <input type="text" name="city" className="w-full md:w-[300px] h-[28px] px-2 text-[13px] outline-none" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
          </div>

          <div className="mb-4">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>Zip code</label>
            <input type="text" name="zip" inputMode="numeric" className="w-full md:w-[200px] h-[28px] px-2 text-[13px] outline-none" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
          </div>

          <div className="mb-6">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>Expire in</label>
            <select name="expire" className="w-full md:w-[150px] h-[24px] text-[13px] outline-none" style={{ ...inputStyle, border: "1px solid var(--border-primary)" }} onFocus={inputFocusHandler} onBlur={inputBlurHandler}>
              <option value="6">6 months</option>
              <option value="3">3 months</option>
              <option value="1">1 month</option>
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-[12px] mb-1" style={{ color: "var(--text-page-muted)" }}>Please type this code</label>
            <div className="mb-1 flex items-center gap-2">
              <img
                src={`/api/captcha?t=${captchaKey}`}
                alt="Verification code"
                width={150}
                height={46}
                className="border"
                style={{ borderColor: "var(--border-primary)" }}
              />
              <button
                type="button"
                onClick={() => setCaptchaKey(Date.now())}
                className="text-[11px] underline bg-transparent border-0 cursor-pointer"
                style={{ color: "var(--color-link)" }}
              >
                New code
              </button>
            </div>
            <input type="text" name="captcha" required autoComplete="off" maxLength={8} className="w-full md:w-[150px] h-[28px] px-2 text-[13px] outline-none uppercase" style={inputStyle} onFocus={inputFocusHandler} onBlur={inputBlurHandler} />
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-1 mb-1">
              <label className="block text-[12px]" style={{ color: "var(--text-page-muted)" }}>Images</label>
              <span className="w-3 h-3 text-[10px] flex items-center justify-center font-bold cursor-pointer rounded-[2px] leading-none pb-[1px]" style={{ border: "1px solid var(--text-footer)", color: "var(--text-footer)" }}>?</span>
              <span className="text-[12px] ml-3" style={{ color: "var(--text-page-muted)" }}>
                Watch our quick <a href="#" className="underline" style={{ color: "var(--color-link)" }}>Tutorial Video</a> on &quot;How to Upload a photo&quot;
              </span>
            </div>
            <div className="w-full md:w-[400px] h-[100px] flex items-center p-2 mb-2" style={{ border: "1px solid var(--border-primary)", backgroundColor: "var(--bg-page-subtle)" }}>
              {imagePreview ? (
                <img src={imagePreview} alt="Selected upload preview" className="h-full w-auto max-w-full object-contain" />
              ) : (
                <div className="w-[80px] h-[80px] flex items-center justify-center text-[11px] font-bold text-center" style={{ backgroundColor: "var(--bg-page-tertiary)", color: "var(--text-page-faint)", border: "1px solid var(--border-medium)" }}>
                  NO IMAGE
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              name="image"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleImageChange}
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => fileInputRef.current?.click()} className="px-2 py-[2px] text-[12px] rounded-sm" style={{ backgroundColor: "var(--bg-page-subtle)", border: "1px solid var(--text-page-faint)", color: "var(--text-page-muted)" }} onMouseEnter={(e) => e.target.style.backgroundColor = "var(--bg-page-tertiary)"} onMouseLeave={(e) => e.target.style.backgroundColor = "var(--bg-page-subtle)"}>Choose File</button>
              <span className="text-[12px]" style={{ color: "var(--text-page-muted)" }}>{imageName || "No file chosen"}</span>
              {imageName && (
                <button type="button" onClick={clearImage} className="text-[11px] underline bg-transparent border-0 cursor-pointer" style={{ color: "var(--color-link)" }}>
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="mb-6">
            <label className="flex items-start gap-2 text-[11px] leading-tight cursor-pointer" style={{ color: "var(--text-page-muted)" }}>
              <input type="checkbox" name="terms" required className="mt-[2px]" />
              <span>
                By posting an ad on ClassifiedAds.com, you agree to be bound by our <a href="#" className="underline" style={{ color: "var(--color-link)" }}>Terms of Use</a> and our <a href="#" className="underline" style={{ color: "var(--color-link)" }}>Privacy Policy</a>. You agree we may moderate ClassifiedAds access/use in our sole discretion, and that your ad may take up to 36 hours to go live. See our list of <a href="#" className="underline" style={{ color: "var(--color-link)" }}>Prohibited Items</a> before posting.
              </span>
            </label>
          </div>

          <div>
            <button type="submit" disabled={pending} className="font-bold text-[14px] px-4 py-[6px] rounded-sm disabled:opacity-60 disabled:cursor-not-allowed" style={{ backgroundColor: "var(--color-orange)", color: "var(--text-header)", boxShadow: "1px 1px 2px rgba(0,0,0,0.3)" }} onMouseEnter={(e) => e.target.style.backgroundColor = "var(--color-orange-hover)"} onMouseLeave={(e) => e.target.style.backgroundColor = "var(--color-orange)"}>
              {pending ? "Posting..." : "Post this ad"}
            </button>
          </div>
        </div>
      )}

      <div className="pt-[15px]" style={{ borderTop: "1px solid var(--border-primary)" }}>
        <p className="text-[11px] m-0" style={{ color: "var(--text-footer)" }}>© 2026 ClassifiedAds.com, Inc. All rights reserved.</p>
      </div>
      </form>
    </main>
  );
}
