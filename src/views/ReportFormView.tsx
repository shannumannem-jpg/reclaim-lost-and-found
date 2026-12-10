import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  EyeOff,
  Lock,
  Plus,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { AREA_OPTIONS, CATEGORY_LABELS } from '../data/sampleData';
import type { CategoryId, ReportItem, ReportType, TimeOfDay, ViewRoute } from '../types/reclaim';
import { inferAiSuggestions } from '../utils/matching';

interface ReportFormViewProps {
  mode: ReportType;
  onBack: () => void;
  onSubmitReport: (item: ReportItem) => void;
  onNavigate: (route: ViewRoute) => void;
}

export const ReportFormView: React.FC<ReportFormViewProps> = ({
  mode,
  onBack,
  onSubmitReport,
}) => {
  const isLost = mode === 'lost';

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('bags');
  const [description, setDescription] = useState('');
  const [approxArea, setApproxArea] = useState(AREA_OPTIONS[0]);
  const [isoDate, setIsoDate] = useState('2026-12-10');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('evening');
  const [photoUrl, setPhotoUrl] = useState<string | undefined>(undefined);
  const [photoName, setPhotoName] = useState<string>('');

  // Editable AI-suggested details
  const [color, setColor] = useState('');
  const [brandOrMaterial, setBrandOrMaterial] = useState('');
  const [visibleFeatures, setVisibleFeatures] = useState<string[]>([]);
  const [newFeature, setNewFeature] = useState('');
  const [aiApplied, setAiApplied] = useState(false);

  // Private details / verification
  const [privateDetail, setPrivateDetail] = useState('');
  const [verifyPrompt, setVerifyPrompt] = useState(
    'What hidden detail, sticker, or inside item is not visible in the public listing?'
  );
  const [verifyAnswer, setVerifyAnswer] = useState('');
  const [notifyOnMatch, setNotifyOnMatch] = useState(true);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isScanning, setIsScanning] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
        applyAiSuggestions(title, description, true);
      }
    };
    reader.readAsDataURL(file);
  };

  const applyAiSuggestions = (t: string, d: string, hasImg: boolean) => {
    const suggestion = inferAiSuggestions(t, d, hasImg);
    setCategory(suggestion.category);
    if (!color.trim()) setColor(suggestion.color);
    if (!brandOrMaterial.trim()) setBrandOrMaterial(suggestion.brandOrMaterial);
    setVisibleFeatures((prev) => (prev.length > 0 ? prev : suggestion.visibleFeatures));
    setAiApplied(true);
  };

  const handleAddFeature = () => {
    const clean = newFeature.trim();
    if (!clean) return;
    if (!visibleFeatures.includes(clean)) {
      setVisibleFeatures((prev) => [...prev, clean]);
    }
    setNewFeature('');
  };

  const handleRemoveFeature = (feat: string) => {
    setVisibleFeatures((prev) => prev.filter((f) => f !== feat));
  };

  const fillQuickExample = () => {
    if (isLost) {
      setTitle('Navy canvas commuter backpack');
      setDescription(
        'Left near the concourse benches around 6:30 PM. Has brown leather zipper pulls and a side mesh bottle pocket.'
      );
      setApproxArea('Central Station');
      setIsoDate('2026-12-10');
      setTimeOfDay('evening');
      setCategory('bags');
      setColor('Navy blue');
      setBrandOrMaterial('Heavyweight canvas with leather pulls');
      setVisibleFeatures(['Brown leather zipper pulls', 'Side mesh pocket']);
      setPrivateDetail('Yellow enamel bicycle pin inside the front pocket, North Branch receipt');
      setAiApplied(true);
    } else {
      setTitle('Brushed silver insulated water bottle');
      setDescription(
        'Found on a park bench overlooking the pedestrian bridge. Matte black loop cap and small scuff near the bottom edge.'
      );
      setApproxArea('Riverside Park');
      setIsoDate('2026-12-09');
      setTimeOfDay('afternoon');
      setCategory('bottles');
      setColor('Brushed silver');
      setBrandOrMaterial('Stainless steel, matte black cap');
      setVisibleFeatures(['Matte black loop cap', 'Small scuff near base']);
      setVerifyPrompt('What sticker is on the bottom base of the bottle?');
      setVerifyAnswer('Round green National Park sticker');
      setAiApplied(true);
    }
    setErrors({});
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = 'Please enter a short, clear item name.';
    if (!description.trim() || description.trim().length < 12) {
      next.description = 'Add a brief description (at least 12 characters) so AI can compare clues.';
    }
    if (!color.trim()) next.color = 'Add the main color (you can edit AI suggestions below).';
    if (isLost && !privateDetail.trim()) {
      next.privateDetail =
        'Add at least one private identifying detail so you can verify ownership later.';
    }
    if (!isLost && (!verifyPrompt.trim() || !verifyAnswer.trim())) {
      next.verifyAnswer =
        'Keep at least one ownership clue private by writing a question and expected answer.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsScanning(true);

    const dateObj = new Date(`${isoDate}T12:00:00`);
    const monthDay = Number.isNaN(dateObj.getTime())
      ? isoDate
      : dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const timeLabel = timeOfDay.charAt(0).toUpperCase() + timeOfDay.slice(1);

    const randomCode = `${isLost ? 'L' : 'F'}-${Math.floor(2100 + Math.random() * 7800)}`;
    const newItem: ReportItem = {
      id: `${mode}-${Date.now()}`,
      code: randomCode,
      type: mode,
      title: title.trim(),
      category,
      color: color.trim(),
      brandOrMaterial: brandOrMaterial.trim() || 'Everyday material',
      visibleFeatures: visibleFeatures.length > 0 ? visibleFeatures : ['Everyday wear'],
      description: description.trim(),
      approxArea,
      areaZone: approxArea,
      dateLabel: `${monthDay}, ${timeLabel}`,
      isoDate,
      timeOfDay,
      photoUrl,
      photoAlt: `${title.trim()} (${color.trim()})`,
      privateClues: isLost ? [privateDetail.trim()] : [verifyAnswer.trim()],
      verificationQuestions: isLost
        ? []
        : [
            {
              id: `q-${Date.now()}`,
              prompt: verifyPrompt.trim(),
              expectedClue: verifyAnswer.trim(),
            },
          ],
      reporterAlias: isLost ? 'Verified owner · You' : 'Verified finder · You',
      createdAtLabel: 'Just now',
      withheldSummary: isLost
        ? 'Private identifying detail & contact info hidden'
        : 'Verification clue kept private until claim check',
      notifyOnMatch,
    };

    window.setTimeout(() => {
      setIsScanning(false);
      onSubmitReport(newItem);
    }, 650);
  };

  return (
    <div className="form-view">
      <div className="container form-container">
        <div className="form-top-bar">
          <button type="button" className="back-link" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={fillQuickExample}>
            Fill sample {isLost ? 'lost' : 'found'} report
          </button>
        </div>

        <div className="form-layout">
          <form className="report-form-card" onSubmit={handleSubmit} noValidate>
            <div className="form-header">
              <span className={`type-tag ${isLost ? 'type-lost' : 'type-found'}`}>
                {isLost ? 'Lost-item report' : 'Found-item report'}
              </span>
              <h1 className="form-title">
                {isLost ? 'Report a lost item' : 'List a found item safely'}
              </h1>
              <p className="form-subtitle">
                {isLost
                  ? 'Share visible traits and an approximate time and area. Reclaim will scan found reports and explain any possible matches.'
                  : 'Help the owner recognize their item without giving away private details that prove ownership.'}
              </p>
            </div>

            {!isLost && (
              <div className="privacy-callout" role="note">
                <Lock size={18} className="callout-icon" aria-hidden="true" />
                <div>
                  <strong>Keep at least one ownership clue private</strong>
                  <p>
                    Avoid photographing serial numbers, inside pockets, or key cuts. Save one
                    hidden detail below so only the real owner can verify it.
                  </p>
                </div>
              </div>
            )}

            {/* Step 1: Item basics & photo */}
            <fieldset className="form-section">
              <legend className="section-legend">1. What is the item?</legend>

              <div className="field-group">
                <label htmlFor="item-title" className="field-label">
                  Short item name <span className="req">*</span>
                </label>
                <input
                  id="item-title"
                  type="text"
                  className={`text-input ${errors.title ? 'has-error' : ''}`}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isLost
                      ? 'e.g. Navy canvas backpack, Silver 24oz water bottle'
                      : 'e.g. Set of house keys on tan leather fob'
                  }
                />
                {errors.title && (
                  <p className="field-error" role="alert">
                    <AlertCircle size={14} /> {errors.title}
                  </p>
                )}
              </div>

              <div className="field-row-2">
                <div className="field-group">
                  <label htmlFor="item-category" className="field-label">
                    Category
                  </label>
                  <select
                    id="item-category"
                    className="select-input"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CategoryId)}
                  >
                    {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="item-photo" className="field-label">
                    Photo (optional)
                  </label>
                  <label htmlFor="item-photo" className="upload-drop">
                    <Upload size={16} />
                    <span>{photoName ? photoName : 'Upload a photo'}</span>
                    <input
                      id="item-photo"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {photoUrl && (
                <div className="uploaded-preview">
                  <img src={photoUrl} alt="Uploaded item preview" />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setPhotoUrl(undefined);
                      setPhotoName('');
                    }}
                  >
                    Remove photo
                  </button>
                </div>
              )}

              <div className="field-group">
                <label htmlFor="item-description" className="field-label">
                  Public description <span className="req">*</span>
                </label>
                <textarea
                  id="item-description"
                  rows={3}
                  className={`textarea-input ${errors.description ? 'has-error' : ''}`}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={
                    isLost
                      ? 'Describe visible appearance, material, brand, or where it may have slipped out...'
                      : 'Describe only outward appearance and general condition. Keep hidden marks private below.'
                  }
                />
                {errors.description && (
                  <p className="field-error" role="alert">
                    <AlertCircle size={14} /> {errors.description}
                  </p>
                )}
                <div className="inline-ai-trigger">
                  <button
                    type="button"
                    className="ai-suggest-btn"
                    onClick={() => applyAiSuggestions(title, description, Boolean(photoUrl))}
                  >
                    <Sparkles size={14} />
                    <span>Auto-fill editable tags from description</span>
                  </button>
                  {aiApplied && (
                    <span className="ai-applied-note">
                      <CheckCircle2 size={14} /> Suggested tags added — edit anything below
                    </span>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Step 2: Editable AI-suggested details */}
            <fieldset className="form-section">
              <legend className="section-legend">2. Visible traits (editable)</legend>

              <div className="field-row-2">
                <div className="field-group">
                  <label htmlFor="item-color" className="field-label">
                    Primary color <span className="req">*</span>
                  </label>
                  <input
                    id="item-color"
                    type="text"
                    className={`text-input ${errors.color ? 'has-error' : ''}`}
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    placeholder="e.g. Navy blue, Brushed silver"
                  />
                  {errors.color && (
                    <p className="field-error" role="alert">
                      <AlertCircle size={14} /> {errors.color}
                    </p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor="item-material" className="field-label">
                    Brand or material
                  </label>
                  <input
                    id="item-material"
                    type="text"
                    className="text-input"
                    value={brandOrMaterial}
                    onChange={(e) => setBrandOrMaterial(e.target.value)}
                    placeholder="e.g. Canvas, Stainless steel"
                  />
                </div>
              </div>

              <div className="field-group">
                <span className="field-label">Visible features</span>
                <div className="feature-tags">
                  {visibleFeatures.map((feat) => (
                    <span key={feat} className="editable-tag">
                      {feat}
                      <button
                        type="button"
                        aria-label={`Remove ${feat}`}
                        onClick={() => handleRemoveFeature(feat)}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="add-feature-row">
                  <input
                    type="text"
                    className="text-input"
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    placeholder="Add a visible feature (e.g. side mesh pocket)"
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleAddFeature}
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
              </div>
            </fieldset>

            {/* Step 3: Approximate date & area */}
            <fieldset className="form-section">
              <legend className="section-legend">3. Approximate date &amp; area</legend>
              <p className="section-helper">
                We only display the neighborhood or transit area—never exact street addresses.
              </p>

              <div className="field-row-3">
                <div className="field-group">
                  <label htmlFor="item-area" className="field-label">
                    Approximate area
                  </label>
                  <select
                    id="item-area"
                    className="select-input"
                    value={approxArea}
                    onChange={(e) => setApproxArea(e.target.value)}
                  >
                    {AREA_OPTIONS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="item-date" className="field-label">
                    Approximate date
                  </label>
                  <input
                    id="item-date"
                    type="date"
                    className="text-input"
                    value={isoDate}
                    onChange={(e) => setIsoDate(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="item-time" className="field-label">
                    Time of day
                  </label>
                  <select
                    id="item-time"
                    className="select-input"
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
                  >
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                    <option value="night">Late night</option>
                  </select>
                </div>
              </div>
            </fieldset>

            {/* Step 4: Private ownership details */}
            <fieldset className="form-section private-fieldset">
              <legend className="section-legend">
                <EyeOff size={16} aria-hidden="true" />
                <span>
                  4. {isLost ? 'Private identifying details' : 'Private ownership check clue'}
                </span>
              </legend>

              {isLost ? (
                <div className="field-group">
                  <label htmlFor="private-detail" className="field-label">
                    Hidden detail only you know <span className="req">*</span>
                  </label>
                  <textarea
                    id="private-detail"
                    rows={2}
                    className={`textarea-input ${errors.privateDetail ? 'has-error' : ''}`}
                    value={privateDetail}
                    onChange={(e) => setPrivateDetail(e.target.value)}
                    placeholder="e.g. Yellow bike pin inside front pocket, initials written under the cap, lockscreen wallpaper..."
                  />
                  <p className="field-hint">
                    Kept private from public pages. Used only when you verify ownership with a
                    finder.
                  </p>
                  {errors.privateDetail && (
                    <p className="field-error" role="alert">
                      <AlertCircle size={14} /> {errors.privateDetail}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div className="field-group">
                    <label htmlFor="verify-prompt" className="field-label">
                      Question for the claimant
                    </label>
                    <input
                      id="verify-prompt"
                      type="text"
                      className="text-input"
                      value={verifyPrompt}
                      onChange={(e) => setVerifyPrompt(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="verify-answer" className="field-label">
                      Private clue answer (never shown publicly) <span className="req">*</span>
                    </label>
                    <input
                      id="verify-answer"
                      type="text"
                      className={`text-input ${errors.verifyAnswer ? 'has-error' : ''}`}
                      value={verifyAnswer}
                      onChange={(e) => setVerifyAnswer(e.target.value)}
                      placeholder="e.g. Round National Park sticker on base, tag stamped 4B"
                    />
                    {errors.verifyAnswer && (
                      <p className="field-error" role="alert">
                        <AlertCircle size={14} /> {errors.verifyAnswer}
                      </p>
                    )}
                  </div>
                </>
              )}

              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={notifyOnMatch}
                  onChange={(e) => setNotifyOnMatch(e.target.checked)}
                />
                <Bell size={15} aria-hidden="true" />
                <span>
                  Notify me privately when a new {isLost ? 'found' : 'lost'} report looks like a
                  possible match
                </span>
              </label>
            </fieldset>

            <div className="form-submit-row">
              <button type="submit" className="btn btn-primary btn-lg" disabled={isScanning}>
                {isScanning
                  ? 'Comparing against recent reports...'
                  : isLost
                  ? 'Submit & check possible matches'
                  : 'Publish safely & check lost reports'}
              </button>
            </div>
          </form>

          {/* Live Public Preview sidebar */}
          <aside className="preview-sidebar" aria-label="Public visibility preview">
            <div className="preview-card-box">
              <div className="preview-box-head">
                <Lock size={15} />
                <span>What others see publicly</span>
              </div>
              <div className="public-mock">
                <div className="card-meta-row">
                  <span className={`type-tag ${isLost ? 'type-lost' : 'type-found'}`}>
                    {isLost ? 'Lost' : 'Found'}
                  </span>
                  <span className="cat-label">{CATEGORY_LABELS[category]}</span>
                </div>
                <h3 className="mock-title">{title.trim() || 'Your item title appears here'}</h3>
                <p className="mock-meta">
                  {color.trim() || 'Color'} · {approxArea} · {timeOfDay}
                </p>
                <p className="mock-desc">
                  {description.trim() ||
                    'Your public description appears here. Keep private marks out of this summary.'}
                </p>
                <div className="mock-hidden-pill">
                  <EyeOff size={13} />
                  <span>
                    Hidden:{' '}
                    {isLost
                      ? privateDetail.trim()
                        ? 'Your private identifying detail'
                        : 'Not added yet'
                      : verifyAnswer.trim()
                      ? 'Your verification clue answer'
                      : 'Add a hidden clue'}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
