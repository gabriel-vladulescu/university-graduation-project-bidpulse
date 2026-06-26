import { Clock, DollarSign, Gavel, ImageIcon, Loader2, Upload } from "lucide-react";
import { FormEvent, useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest, AUCTION_CATEGORIES, CATEGORY_LABELS, Auction, uploadAuctionImage } from "../api";
import { FormField, PageHeader } from "../components/ui";
import { formatCurrency, formatDuration } from "../lib";

const DURATION_PRESETS = [
  { value: 3, label: "3 min" },
  { value: 15, label: "15 min" },
  { value: 60, label: "1 hour" },
  { value: 1440, label: "24 hours" },
  { value: 4320, label: "3 days" },
];

interface FormErrors {
  title?: string;
  description?: string;
  imageUrl?: string;
  startingPrice?: string;
  durationMinutes?: string;
}

export default function CreateAuctionPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", description: "", imageUrl: "", startingPrice: 100, durationMinutes: 60, category: "OTHER" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [customDuration, setCustomDuration] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  function validate(): FormErrors {
    const e: FormErrors = {};
    if (!form.title.trim()) e.title = "Title is required";
    else if (form.title.trim().length < 3) e.title = "Title must be at least 3 characters";
    if (!form.description.trim()) e.description = "Description is required";
    else if (form.description.trim().length < 10) e.description = "Description must be at least 10 characters";
    if (form.imageUrl && !/^https?:\/\/.+/.test(form.imageUrl)) e.imageUrl = "Must be a valid URL starting with http(s)";
    if (!form.startingPrice || form.startingPrice < 1) e.startingPrice = "Starting price must be at least $1";
    if (!form.durationMinutes || form.durationMinutes < 1) e.durationMinutes = "Duration must be at least 1 minute";
    return e;
  }

  function updateField(field: string, value: string | number) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) await handleImageUpload(file);
  }, []);

  async function handleImageUpload(file?: File) {
    if (!file) return;
    setSubmitError("");
    setUploading(true);
    try {
      const result = await uploadAuctionImage(file);
      setForm((current) => ({ ...current, imageUrl: result.imageUrl }));
      setErrors((prev) => ({ ...prev, imageUrl: undefined }));
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const auction = await apiRequest<Auction>("/auctions", { method: "POST", body: JSON.stringify(form) });
      navigate(`/auctions/${auction.id}`);
    } catch (err: any) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const isPreset = DURATION_PRESETS.some((p) => p.value === form.durationMinutes) && !customDuration;

  // Live preview data
  const preview = useMemo(() => ({
    title: form.title || "Auction title",
    description: form.description || "Auction description will appear here...",
    price: formatCurrency(form.startingPrice || 0),
    duration: formatDuration(form.durationMinutes || 0),
    hasImage: Boolean(form.imageUrl),
  }), [form]);

  return (
    <section className="create-auction-layout">
      <div className="create-auction-form-col">
        <PageHeader eyebrow="Seller desk" title="Create auction" subtitle="List your item and set the starting conditions." />

        <form className="card form-card" onSubmit={submit}>
          <FormField label="Title" error={errors.title} required hint="Give your auction a clear, descriptive title">
            <input
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Vintage Chronograph Watch"
              maxLength={100}
            />
          </FormField>

          <FormField label="Description" error={errors.description} required hint="Describe the item, condition, and anything bidders should know">
            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Provide details about what you're auctioning..."
              maxLength={1000}
            />
          </FormField>

          <FormField label="Image" error={errors.imageUrl} hint="Upload a file or provide a direct URL">
            <div
              className={`drop-zone ${dragActive ? "drop-zone-active" : ""} ${form.imageUrl ? "drop-zone-has-image" : ""}`}
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              {form.imageUrl ? (
                <div className="upload-preview">
                  <img src={form.imageUrl} alt="Preview" />
                  <div>
                    <span>{uploading ? "Uploading..." : "Image ready"}</span>
                    <button type="button" className="ghost-button" onClick={() => updateField("imageUrl", "")}>Remove</button>
                  </div>
                </div>
              ) : (
                <div className="drop-zone-content">
                  {uploading ? <Loader2 size={24} className="spinning" /> : <Upload size={24} />}
                  <span>{uploading ? "Uploading..." : "Drag & drop an image or click to browse"}</span>
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files?.[0])} />
                </div>
              )}
            </div>
            <input
              type="url"
              placeholder="Or paste image URL: https://..."
              value={form.imageUrl}
              onChange={(e) => updateField("imageUrl", e.target.value)}
            />
          </FormField>

          <FormField label="Category" hint="Choose the most relevant category for your item">
            <select value={form.category} onChange={(e) => updateField("category", e.target.value)}>
              {AUCTION_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Starting price" error={errors.startingPrice} required>
            <div className="price-input-wrapper">
              <DollarSign size={16} />
              <input
                type="number"
                min="1"
                step="1"
                value={form.startingPrice}
                onChange={(e) => updateField("startingPrice", Number(e.target.value))}
              />
            </div>
          </FormField>

          <FormField label="Duration" error={errors.durationMinutes} required hint={`Auction will run for ${formatDuration(form.durationMinutes)}`}>
            <div className="duration-presets">
              {DURATION_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  className={`duration-btn ${isPreset && form.durationMinutes === preset.value ? "active" : ""}`}
                  onClick={() => { setForm((f) => ({ ...f, durationMinutes: preset.value })); setCustomDuration(false); setErrors((e) => ({ ...e, durationMinutes: undefined })); }}
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                className={`duration-btn ${customDuration ? "active" : ""}`}
                onClick={() => setCustomDuration(true)}
              >
                Custom
              </button>
            </div>
            {customDuration && (
              <input
                type="number"
                min="1"
                value={form.durationMinutes}
                onChange={(e) => updateField("durationMinutes", Number(e.target.value))}
                placeholder="Minutes"
              />
            )}
          </FormField>

          {submitError && <div className="error">{submitError}</div>}

          <button className="primary-button" type="submit" disabled={submitting}>
            {submitting ? <><Loader2 size={18} className="spinning" /> Creating auction...</> : <><Gavel size={18} /> Create auction</>}
          </button>
        </form>
      </div>

      <div className="create-auction-preview-col">
        <div className="preview-sticky">
          <p className="eyebrow">Live preview</p>
          <div className="auction-card preview-card">
            <div className="auction-image">
              {preview.hasImage ? <img src={form.imageUrl} alt="Preview" /> : <div className="auction-image-fallback" style={{ background: "linear-gradient(135deg, #4426d9 0%, #7c5df5 100%)" }}><span className="auction-image-letter">{preview.title.charAt(0)}</span></div>}
              <span className="status-pill status-draft">DRAFT</span>
            </div>
            <div className="auction-card-body">
              <div className="card-head"><Gavel size={18} /><h2>{preview.title}</h2></div>
              <p className="card-description">{preview.description}</p>
              <div className="auction-price-row">
                <div>
                  <span className="metric-label small">Starting price</span>
                  <strong>{preview.price}</strong>
                </div>
              </div>
              <div className="auction-card-footer">
                <span><Clock size={14} /> {preview.duration}</span>
                <span className="status-pill status-draft small">DRAFT</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
