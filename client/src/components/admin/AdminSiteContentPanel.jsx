import { useEffect, useState } from 'react';
import { api } from '../../api.js';
import { FALLBACK_SITE_CONTENT, useSiteContent } from '../../context/SiteContentContext.jsx';
import AdminImageField from './AdminImageField.jsx';

const PAGE_TABS = [
  { id: 'home', label: 'Home Page', resetKey: 'home' },
  { id: 'servicesPage', label: 'Care & Services', resetKey: 'servicesPage' },
  { id: 'doctorsPage', label: 'Find a Doctor', resetKey: 'doctorsPage' },
  { id: 'aboutAndGuide', label: 'About & Guide', resetKey: '' },
  { id: 'galleryAndBlog', label: 'Gallery & Blog', resetKey: '' },
  { id: 'contactAndFooter', label: 'Contact & Footer', resetKey: '' },
];

export default function AdminSiteContentPanel({ siteContent, onRefresh, onNotify }) {
  const { refreshSiteContent } = useSiteContent();
  const [pageTab, setPageTab] = useState('home');
  const [draft, setDraft] = useState(() => structuredClone(siteContent || FALLBACK_SITE_CONTENT));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (siteContent) {
      setDraft(structuredClone(siteContent));
    }
  }, [siteContent]);

  const setField = (path, value) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      let cursor = next;
      for (let i = 0; i < path.length - 1; i += 1) {
        cursor = cursor[path[i]];
      }
      cursor[path[path.length - 1]] = value;
      return next;
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateAdminSiteContent(draft);
      await Promise.all([onRefresh(), refreshSiteContent()]);
      onNotify('Website section images, titles, and descriptions updated live.');
    } catch (err) {
      onNotify(err.message || 'Failed to save website content.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (pageKey) => {
    setSaving(true);
    try {
      const res = await api.resetAdminSiteContent(pageKey);
      if (res.content) setDraft(structuredClone(res.content));
      await Promise.all([onRefresh(), refreshSiteContent()]);
      onNotify(pageKey ? 'Section restored to default copy and images.' : 'All website sections restored to defaults.');
    } catch (err) {
      onNotify(err.message || 'Failed to reset section defaults.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const currentTabMeta = PAGE_TABS.find((t) => t.id === pageTab);

  return (
    <form className="admin-site-editor" onSubmit={handleSave}>
      <div className="admin-panel-card">
        <div className="admin-panel-head">
          <div>
            <h3>Website Sections, Images &amp; Card Copy</h3>
            <p>Edit every page banner, section photo, card title, and description across the site</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline admin-btn-sm"
              onClick={() => handleReset(currentTabMeta?.resetKey || '')}
              disabled={saving}
            >
              {currentTabMeta?.resetKey ? 'Reset Page Defaults' : 'Reset All Defaults'}
            </button>
            <button type="submit" className="btn btn-primary admin-btn-sm" disabled={saving}>
              {saving ? 'Saving...' : 'Save Website Changes'}
            </button>
          </div>
        </div>

        <div className="admin-subtab-row" role="tablist" aria-label="Website page editors">
          {PAGE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={pageTab === tab.id}
              className={`admin-subtab-btn ${pageTab === tab.id ? 'active' : ''}`}
              onClick={() => setPageTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* HOME PAGE */}
        {pageTab === 'home' && (
          <div className="admin-sections-stack">
            <div className="admin-section-block">
              <h4>1. Hero Section &amp; Key Metrics</h4>
              <div className="admin-form-grid-3">
                <label className="admin-field">
                  <span>Eyebrow Label</span>
                  <input
                    className="input"
                    value={draft.home.hero.eyebrow}
                    onChange={(e) => setField(['home', 'hero', 'eyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Main Heading (Part 1)</span>
                  <input
                    className="input"
                    value={draft.home.hero.title}
                    onChange={(e) => setField(['home', 'hero', 'title'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Highlighted Heading (Part 2)</span>
                  <input
                    className="input"
                    value={draft.home.hero.titleAccent}
                    onChange={(e) => setField(['home', 'hero', 'titleAccent'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Hero Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.home.hero.subtitle}
                  onChange={(e) => setField(['home', 'hero', 'subtitle'], e.target.value)}
                />
              </label>
              <AdminImageField
                label="Hero Photograph"
                value={draft.home.hero.image}
                onChange={(url) => setField(['home', 'hero', 'image'], url)}
                onNotify={onNotify}
              />
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hero Photo Overlay Title</span>
                  <input
                    className="input"
                    value={draft.home.hero.visualTitle}
                    onChange={(e) => setField(['home', 'hero', 'visualTitle'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Hero Photo Overlay Subtitle</span>
                  <input
                    className="input"
                    value={draft.home.hero.visualSubtitle}
                    onChange={(e) => setField(['home', 'hero', 'visualSubtitle'], e.target.value)}
                  />
                </label>
              </div>
              <div className="admin-form-grid-3">
                {draft.home.hero.metrics.map((metric, idx) => (
                  <div key={idx} className="admin-mini-card">
                    <label className="admin-field">
                      <span>Metric #{idx + 1} Value</span>
                      <input
                        className="input"
                        value={metric.value}
                        onChange={(e) => setField(['home', 'hero', 'metrics', idx, 'value'], e.target.value)}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Metric #{idx + 1} Label</span>
                      <input
                        className="input"
                        value={metric.label}
                        onChange={(e) => setField(['home', 'hero', 'metrics', idx, 'label'], e.target.value)}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-section-block">
              <h4>2. Clinical Specialties Directory Header</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Eyebrow</span>
                  <input
                    className="input"
                    value={draft.home.specialtiesHeader.eyebrow}
                    onChange={(e) => setField(['home', 'specialtiesHeader', 'eyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Section Title</span>
                  <input
                    className="input"
                    value={draft.home.specialtiesHeader.title}
                    onChange={(e) => setField(['home', 'specialtiesHeader', 'title'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Section Description</span>
                <input
                  className="input"
                  value={draft.home.specialtiesHeader.description}
                  onChange={(e) => setField(['home', 'specialtiesHeader', 'description'], e.target.value)}
                />
              </label>
            </div>

            <div className="admin-section-block">
              <h4>3. Modern Diagnostics Showcase &amp; 4 Capability Cards</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Eyebrow</span>
                  <input
                    className="input"
                    value={draft.home.diagnosticsBand.eyebrow}
                    onChange={(e) => setField(['home', 'diagnosticsBand', 'eyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Section Title</span>
                  <input
                    className="input"
                    value={draft.home.diagnosticsBand.title}
                    onChange={(e) => setField(['home', 'diagnosticsBand', 'title'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Section Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.home.diagnosticsBand.description}
                  onChange={(e) => setField(['home', 'diagnosticsBand', 'description'], e.target.value)}
                />
              </label>
              <AdminImageField
                label="Diagnostics Showcase Photograph"
                value={draft.home.diagnosticsBand.image}
                onChange={(url) => setField(['home', 'diagnosticsBand', 'image'], url)}
                onNotify={onNotify}
              />
              <div className="admin-form-grid-2">
                {draft.home.diagnosticsBand.cards.map((card, idx) => (
                  <div key={idx} className="admin-mini-card">
                    <label className="admin-field">
                      <span>Diagnostic Card #{idx + 1} Title</span>
                      <input
                        className="input"
                        value={card.title}
                        onChange={(e) => setField(['home', 'diagnosticsBand', 'cards', idx, 'title'], e.target.value)}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Diagnostic Card #{idx + 1} Description</span>
                      <textarea
                        className="textarea"
                        rows={2}
                        value={card.detail}
                        onChange={(e) => setField(['home', 'diagnosticsBand', 'cards', idx, 'detail'], e.target.value)}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-section-block">
              <h4>4. Featured Specialists &amp; 3 Visit Step Cards</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Doctors Section Eyebrow</span>
                  <input
                    className="input"
                    value={draft.home.doctorsHeader.eyebrow}
                    onChange={(e) => setField(['home', 'doctorsHeader', 'eyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Doctors Section Title</span>
                  <input
                    className="input"
                    value={draft.home.doctorsHeader.title}
                    onChange={(e) => setField(['home', 'doctorsHeader', 'title'], e.target.value)}
                  />
                </label>
              </div>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Visit Steps Eyebrow</span>
                  <input
                    className="input"
                    value={draft.home.visitSteps.eyebrow}
                    onChange={(e) => setField(['home', 'visitSteps', 'eyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Visit Steps Title</span>
                  <input
                    className="input"
                    value={draft.home.visitSteps.title}
                    onChange={(e) => setField(['home', 'visitSteps', 'title'], e.target.value)}
                  />
                </label>
              </div>
              <div className="admin-form-grid-3">
                {draft.home.visitSteps.cards.map((card, idx) => (
                  <div key={idx} className="admin-mini-card">
                    <label className="admin-field">
                      <span>Step #{idx + 1} Label</span>
                      <input
                        className="input"
                        value={card.stepLabel}
                        onChange={(e) => setField(['home', 'visitSteps', 'cards', idx, 'stepLabel'], e.target.value)}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Card Title</span>
                      <input
                        className="input"
                        value={card.title}
                        onChange={(e) => setField(['home', 'visitSteps', 'cards', idx, 'title'], e.target.value)}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Card Description</span>
                      <textarea
                        className="textarea"
                        rows={2}
                        value={card.description}
                        onChange={(e) => setField(['home', 'visitSteps', 'cards', idx, 'description'], e.target.value)}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-section-block">
              <h4>5. Hospital Story, Urgent 24/7 Banner &amp; Location Map</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Story Eyebrow</span>
                  <input
                    className="input"
                    value={draft.home.storyBand.eyebrow}
                    onChange={(e) => setField(['home', 'storyBand', 'eyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Story Title</span>
                  <input
                    className="input"
                    value={draft.home.storyBand.title}
                    onChange={(e) => setField(['home', 'storyBand', 'title'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Story Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.home.storyBand.description}
                  onChange={(e) => setField(['home', 'storyBand', 'description'], e.target.value)}
                />
              </label>
              <AdminImageField
                label="Hospital Story Photograph"
                value={draft.home.storyBand.image}
                onChange={(url) => setField(['home', 'storyBand', 'image'], url)}
                onNotify={onNotify}
              />

              <div className="admin-form-grid-3">
                <label className="admin-field">
                  <span>Urgent Banner Highlight</span>
                  <input
                    className="input"
                    value={draft.home.urgentBanner.badge}
                    onChange={(e) => setField(['home', 'urgentBanner', 'badge'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Urgent Banner Title</span>
                  <input
                    className="input"
                    value={draft.home.urgentBanner.title}
                    onChange={(e) => setField(['home', 'urgentBanner', 'title'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Urgent Phone Number</span>
                  <input
                    className="input"
                    value={draft.home.urgentBanner.phone}
                    onChange={(e) => setField(['home', 'urgentBanner', 'phone'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Urgent Banner Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.home.urgentBanner.description}
                  onChange={(e) => setField(['home', 'urgentBanner', 'description'], e.target.value)}
                />
              </label>

              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Blog Section Eyebrow</span>
                  <input
                    className="input"
                    value={draft.home.journalHeader.eyebrow}
                    onChange={(e) => setField(['home', 'journalHeader', 'eyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Blog Section Title</span>
                  <input
                    className="input"
                    value={draft.home.journalHeader.title}
                    onChange={(e) => setField(['home', 'journalHeader', 'title'], e.target.value)}
                  />
                </label>
              </div>

              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Location Section Eyebrow</span>
                  <input
                    className="input"
                    value={draft.home.locationBand.eyebrow}
                    onChange={(e) => setField(['home', 'locationBand', 'eyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Location Section Title</span>
                  <input
                    className="input"
                    value={draft.home.locationBand.title}
                    onChange={(e) => setField(['home', 'locationBand', 'title'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Location Description</span>
                <input
                  className="input"
                  value={draft.home.locationBand.description}
                  onChange={(e) => setField(['home', 'locationBand', 'description'], e.target.value)}
                />
              </label>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hours &amp; Desk Line</span>
                  <input
                    className="input"
                    value={draft.home.locationBand.hoursLine}
                    onChange={(e) => setField(['home', 'locationBand', 'hoursLine'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Map Card Address</span>
                  <input
                    className="input"
                    value={draft.home.locationBand.mapCardAddress}
                    onChange={(e) => setField(['home', 'locationBand', 'mapCardAddress'], e.target.value)}
                  />
                </label>
              </div>
              <AdminImageField
                label="Location Map Image"
                value={draft.home.locationBand.image}
                onChange={(url) => setField(['home', 'locationBand', 'image'], url)}
                onNotify={onNotify}
              />
            </div>
          </div>
        )}

        {/* CARE & SERVICES PAGE */}
        {pageTab === 'servicesPage' && (
          <div className="admin-sections-stack">
            <div className="admin-section-block">
              <h4>Care &amp; Services Page Banner</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hero Eyebrow</span>
                  <input
                    className="input"
                    value={draft.servicesPage.heroEyebrow}
                    onChange={(e) => setField(['servicesPage', 'heroEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Hero Title</span>
                  <input
                    className="input"
                    value={draft.servicesPage.heroTitle}
                    onChange={(e) => setField(['servicesPage', 'heroTitle'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Hero Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.servicesPage.heroDescription}
                  onChange={(e) => setField(['servicesPage', 'heroDescription'], e.target.value)}
                />
              </label>
            </div>

            <div className="admin-section-block">
              <h4>Section Headings (Individual Cards are edited in Services &amp; Specialties Tab)</h4>
              <div className="admin-form-grid-3">
                <label className="admin-field">
                  <span>Diagnostics Eyebrow</span>
                  <input
                    className="input"
                    value={draft.servicesPage.diagnosticSectionEyebrow}
                    onChange={(e) => setField(['servicesPage', 'diagnosticSectionEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Diagnostics Section Title</span>
                  <input
                    className="input"
                    value={draft.servicesPage.diagnosticSectionTitle}
                    onChange={(e) => setField(['servicesPage', 'diagnosticSectionTitle'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Right-side Note</span>
                  <input
                    className="input"
                    value={draft.servicesPage.diagnosticSectionNote}
                    onChange={(e) => setField(['servicesPage', 'diagnosticSectionNote'], e.target.value)}
                  />
                </label>
              </div>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Specialties Eyebrow</span>
                  <input
                    className="input"
                    value={draft.servicesPage.specialtySectionEyebrow}
                    onChange={(e) => setField(['servicesPage', 'specialtySectionEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Specialties Section Title</span>
                  <input
                    className="input"
                    value={draft.servicesPage.specialtySectionTitle}
                    onChange={(e) => setField(['servicesPage', 'specialtySectionTitle'], e.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* FIND A DOCTOR PAGE */}
        {pageTab === 'doctorsPage' && (
          <div className="admin-sections-stack">
            <div className="admin-section-block">
              <h4>Find a Doctor Page Header &amp; Notices</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hero Eyebrow</span>
                  <input
                    className="input"
                    value={draft.doctorsPage.heroEyebrow}
                    onChange={(e) => setField(['doctorsPage', 'heroEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Hero Title</span>
                  <input
                    className="input"
                    value={draft.doctorsPage.heroTitle}
                    onChange={(e) => setField(['doctorsPage', 'heroTitle'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Hero Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.doctorsPage.heroDescription}
                  onChange={(e) => setField(['doctorsPage', 'heroDescription'], e.target.value)}
                />
              </label>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Travel Notice Title</span>
                  <input
                    className="input"
                    value={draft.doctorsPage.travelNoticeTitle}
                    onChange={(e) => setField(['doctorsPage', 'travelNoticeTitle'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Bottom CTA Title</span>
                  <input
                    className="input"
                    value={draft.doctorsPage.ctaTitle}
                    onChange={(e) => setField(['doctorsPage', 'ctaTitle'], e.target.value)}
                  />
                </label>
              </div>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Travel Notice Description</span>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={draft.doctorsPage.travelNoticeDescription}
                    onChange={(e) => setField(['doctorsPage', 'travelNoticeDescription'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Bottom CTA Description</span>
                  <textarea
                    className="textarea"
                    rows={2}
                    value={draft.doctorsPage.ctaDescription}
                    onChange={(e) => setField(['doctorsPage', 'ctaDescription'], e.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ABOUT & PATIENT GUIDE */}
        {pageTab === 'aboutAndGuide' && (
          <div className="admin-sections-stack">
            <div className="admin-section-block">
              <h4>About Royal Page</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hero Eyebrow</span>
                  <input
                    className="input"
                    value={draft.aboutPage.heroEyebrow}
                    onChange={(e) => setField(['aboutPage', 'heroEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Hero Title</span>
                  <input
                    className="input"
                    value={draft.aboutPage.heroTitle}
                    onChange={(e) => setField(['aboutPage', 'heroTitle'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Hero Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.aboutPage.heroDescription}
                  onChange={(e) => setField(['aboutPage', 'heroDescription'], e.target.value)}
                />
              </label>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Mission Eyebrow</span>
                  <input
                    className="input"
                    value={draft.aboutPage.missionEyebrow}
                    onChange={(e) => setField(['aboutPage', 'missionEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Mission Title</span>
                  <input
                    className="input"
                    value={draft.aboutPage.missionTitle}
                    onChange={(e) => setField(['aboutPage', 'missionTitle'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Mission Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.aboutPage.missionDescription}
                  onChange={(e) => setField(['aboutPage', 'missionDescription'], e.target.value)}
                />
              </label>
              <AdminImageField
                label="About Mission Photograph"
                value={draft.aboutPage.missionImage}
                onChange={(url) => setField(['aboutPage', 'missionImage'], url)}
                onNotify={onNotify}
              />
            </div>

            <div className="admin-section-block">
              <h4>Patient Guide Page &amp; 3 Preparation Cards</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hero Eyebrow</span>
                  <input
                    className="input"
                    value={draft.patientGuidePage.heroEyebrow}
                    onChange={(e) => setField(['patientGuidePage', 'heroEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Hero Title</span>
                  <input
                    className="input"
                    value={draft.patientGuidePage.heroTitle}
                    onChange={(e) => setField(['patientGuidePage', 'heroTitle'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Hero Description</span>
                <input
                  className="input"
                  value={draft.patientGuidePage.heroDescription}
                  onChange={(e) => setField(['patientGuidePage', 'heroDescription'], e.target.value)}
                />
              </label>

              <div className="admin-form-grid-3">
                {draft.patientGuidePage.cards.map((card, idx) => (
                  <div key={idx} className="admin-mini-card">
                    <label className="admin-field">
                      <span>Card #{idx + 1} Step</span>
                      <input
                        className="input"
                        value={card.stepLabel}
                        onChange={(e) => setField(['patientGuidePage', 'cards', idx, 'stepLabel'], e.target.value)}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Card Title</span>
                      <input
                        className="input"
                        value={card.title}
                        onChange={(e) => setField(['patientGuidePage', 'cards', idx, 'title'], e.target.value)}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Card Description</span>
                      <textarea
                        className="textarea"
                        rows={2}
                        value={card.description}
                        onChange={(e) => setField(['patientGuidePage', 'cards', idx, 'description'], e.target.value)}
                      />
                    </label>
                  </div>
                ))}
              </div>

              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Privacy Section Title</span>
                  <input
                    className="input"
                    value={draft.patientGuidePage.privacyTitle}
                    onChange={(e) => setField(['patientGuidePage', 'privacyTitle'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Privacy Section Eyebrow</span>
                  <input
                    className="input"
                    value={draft.patientGuidePage.privacyEyebrow}
                    onChange={(e) => setField(['patientGuidePage', 'privacyEyebrow'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Privacy Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.patientGuidePage.privacyDescription}
                  onChange={(e) => setField(['patientGuidePage', 'privacyDescription'], e.target.value)}
                />
              </label>
            </div>
          </div>
        )}

        {/* GALLERY & BLOG HEADERS */}
        {pageTab === 'galleryAndBlog' && (
          <div className="admin-sections-stack">
            <div className="admin-section-block">
              <h4>Gallery Page Banner</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hero Eyebrow</span>
                  <input
                    className="input"
                    value={draft.galleryPage.heroEyebrow}
                    onChange={(e) => setField(['galleryPage', 'heroEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Hero Title</span>
                  <input
                    className="input"
                    value={draft.galleryPage.heroTitle}
                    onChange={(e) => setField(['galleryPage', 'heroTitle'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Hero Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.galleryPage.heroDescription}
                  onChange={(e) => setField(['galleryPage', 'heroDescription'], e.target.value)}
                />
              </label>
            </div>

            <div className="admin-section-block">
              <h4>Blog &amp; News Page Banner</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hero Eyebrow</span>
                  <input
                    className="input"
                    value={draft.blogPage.heroEyebrow}
                    onChange={(e) => setField(['blogPage', 'heroEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Hero Title</span>
                  <input
                    className="input"
                    value={draft.blogPage.heroTitle}
                    onChange={(e) => setField(['blogPage', 'heroTitle'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Hero Description</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.blogPage.heroDescription}
                  onChange={(e) => setField(['blogPage', 'heroDescription'], e.target.value)}
                />
              </label>
            </div>
          </div>
        )}

        {/* CONTACT & FOOTER */}
        {pageTab === 'contactAndFooter' && (
          <div className="admin-sections-stack">
            <div className="admin-section-block">
              <h4>Contact &amp; Visit Page</h4>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hero Eyebrow</span>
                  <input
                    className="input"
                    value={draft.contactPage.heroEyebrow}
                    onChange={(e) => setField(['contactPage', 'heroEyebrow'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Hero Title</span>
                  <input
                    className="input"
                    value={draft.contactPage.heroTitle}
                    onChange={(e) => setField(['contactPage', 'heroTitle'], e.target.value)}
                  />
                </label>
              </div>
              <label className="admin-field">
                <span>Hero Address / Description</span>
                <input
                  className="input"
                  value={draft.contactPage.heroDescription}
                  onChange={(e) => setField(['contactPage', 'heroDescription'], e.target.value)}
                />
              </label>
              <div className="admin-form-grid-3">
                <label className="admin-field">
                  <span>Appointments Phone</span>
                  <input
                    className="input"
                    value={draft.contactPage.phoneAppointments}
                    onChange={(e) => setField(['contactPage', 'phoneAppointments'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Information Desk Phone</span>
                  <input
                    className="input"
                    value={draft.contactPage.phoneInfo}
                    onChange={(e) => setField(['contactPage', 'phoneInfo'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Email</span>
                  <input
                    className="input"
                    value={draft.contactPage.email}
                    onChange={(e) => setField(['contactPage', 'email'], e.target.value)}
                  />
                </label>
              </div>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Hours Notice</span>
                  <input
                    className="input"
                    value={draft.contactPage.hoursText}
                    onChange={(e) => setField(['contactPage', 'hoursText'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Inquiry Form Card Title</span>
                  <input
                    className="input"
                    value={draft.contactPage.formCardTitle}
                    onChange={(e) => setField(['contactPage', 'formCardTitle'], e.target.value)}
                  />
                </label>
              </div>
              <AdminImageField
                label="Contact Page Location Map Image"
                value={draft.contactPage.mapImage}
                onChange={(url) => setField(['contactPage', 'mapImage'], url)}
                onNotify={onNotify}
              />
            </div>

            <div className="admin-section-block">
              <h4>Site Footer Copy</h4>
              <label className="admin-field">
                <span>Hospital Summary</span>
                <textarea
                  className="textarea"
                  rows={2}
                  value={draft.footer.description}
                  onChange={(e) => setField(['footer', 'description'], e.target.value)}
                />
              </label>
              <label className="admin-field">
                <span>Footer Address</span>
                <input
                  className="input"
                  value={draft.footer.address}
                  onChange={(e) => setField(['footer', 'address'], e.target.value)}
                />
              </label>
              <div className="admin-form-grid-2">
                <label className="admin-field">
                  <span>Bangla Motto Line</span>
                  <input
                    className="input"
                    value={draft.footer.taglineBn}
                    onChange={(e) => setField(['footer', 'taglineBn'], e.target.value)}
                  />
                </label>
                <label className="admin-field">
                  <span>Copyright Line</span>
                  <input
                    className="input"
                    value={draft.footer.copyright}
                    onChange={(e) => setField(['footer', 'copyright'], e.target.value)}
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}
