import { useEffect, useState } from "react";
import type {
  SectionAppearance,
  SectionId,
  SiteContent,
} from "../data/site-content";
import { sectionIds, sectionLabels, siteContent } from "../data/site-content";

export type PatchSiteContent = <K extends keyof SiteContent>(
  section: K,
  values: Partial<SiteContent[K]>
) => void;

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  hint?: string;
}) {
  return (
    <label className="editor-field">
      <span>{label}</span>
      {hint && <span className="content-field-hint">{hint}</span>}
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </label>
  );
}

function LinesField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  hint?: string;
}) {
  return (
    <TextField
      label={label}
      value={value.join("\n")}
      multiline
      hint={hint}
      onChange={(text) => onChange(text.split("\n"))}
    />
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [hex, setHex] = useState(value);
  useEffect(() => {
    setHex(value);
  }, [value]);
  const update = (next: string) => {
    setHex(next);
    if (/^#[\da-f]{6}$/iu.test(next)) onChange(next);
  };
  return (
    <div className="editor-color-field">
      <label className="editor-color-label">
        <input
          aria-label={`Pilih ${label.toLowerCase()}`}
          type="color"
          value={value}
          onChange={(event) => update(event.target.value)}
        />
        <span>{label}</span>
      </label>
      <input
        aria-label={`Kode hex ${label.toLowerCase()}`}
        className="editor-hex"
        type="text"
        maxLength={7}
        spellCheck={false}
        value={hex}
        onBlur={() => setHex(value)}
        onChange={(event) => update(event.target.value)}
      />
    </div>
  );
}

const colorLabels: Record<keyof SectionAppearance, string> = {
  background: "Background",
  heading: "Heading",
  text: "Teks isi",
  muted: "Teks sekunder",
  accent: "Aksen",
};

function AppearanceEditor({
  section,
  content,
  onChange,
}: {
  section: SectionId;
  content: SiteContent;
  onChange: PatchSiteContent;
}) {
  const colors = content.appearance[section];
  return (
    <section aria-label="Warna section" className="editor-appearance">
      <div className="editor-group-heading">
        <h4>Palet warna</h4>
        <button
          className="editor-text-button"
          type="button"
          onClick={() =>
            onChange("appearance", {
              [section]: { ...siteContent.appearance[section] },
            })
          }
        >
          Reset warna
        </button>
      </div>
      <div className="editor-colors">
        {(Object.keys(colorLabels) as Array<keyof SectionAppearance>).map(
          (key) => (
            <ColorField
              key={`${section}-${key}`}
              label={colorLabels[key]}
              value={colors[key]}
              onChange={(value) =>
                onChange("appearance", {
                  [section]: { ...colors, [key]: value },
                })
              }
            />
          )
        )}
      </div>
      <p className="content-field-hint">
        Klik swatch untuk memilih warna atau masukkan kode hex. Heading, isi,
        serta teks sekunder dapat diatur terpisah.
      </p>
    </section>
  );
}

function SectionFields({
  section,
  content,
  onChange,
}: {
  section: SectionId;
  content: SiteContent;
  onChange: PatchSiteContent;
}) {
  switch (section) {
    case "header":
      return (
        <>
          <TextField
            label="Nama / identitas"
            value={content.header.brand}
            onChange={(brand) => onChange("header", { brand })}
          />
          <TextField
            label="Status ketersediaan"
            value={content.header.availability}
            onChange={(availability) => onChange("header", { availability })}
          />
          {(["work", "about", "contact"] as const).map((key, index) => (
            <TextField
              key={key}
              label={["Label Karya", "Label Tentang", "Label Kontak"][index]}
              value={content.header.nav[key]}
              onChange={(value) =>
                onChange("header", {
                  nav: { ...content.header.nav, [key]: value },
                })
              }
            />
          ))}
        </>
      );
    case "hero":
      return (
        <>
          <TextField
            label="Kalimat pengantar"
            value={content.hero.eyebrow}
            onChange={(eyebrow) => onChange("hero", { eyebrow })}
          />
          <TextField
            label="Periode portfolio"
            value={content.hero.period}
            onChange={(period) => onChange("hero", { period })}
          />
          <LinesField
            label="Heading utama"
            value={content.hero.title}
            onChange={(title) => onChange("hero", { title })}
            hint="Gunakan baris baru jika ingin memisahkan heading."
          />
          <TextField
            label="Deskripsi"
            multiline
            value={content.hero.description}
            onChange={(description) => onChange("hero", { description })}
          />
          <TextField
            label="Teks tombol"
            value={content.hero.cta}
            onChange={(cta) => onChange("hero", { cta })}
          />
          <TextField
            label="URL / path gambar"
            value={content.hero.image}
            onChange={(image) => onChange("hero", { image })}
          />
          <TextField
            label="Deskripsi aksesibilitas gambar"
            value={content.hero.imageAlt}
            onChange={(imageAlt) => onChange("hero", { imageAlt })}
          />
          <LinesField
            label="Caption gambar"
            hint="Satu item per baris."
            value={content.hero.imageCaption}
            onChange={(imageCaption) => onChange("hero", { imageCaption })}
          />
        </>
      );
    case "intro":
      return (
        <>
          <TextField
            label="Label section"
            value={content.intro.eyebrow}
            onChange={(eyebrow) => onChange("intro", { eyebrow })}
          />
          <TextField
            label="Heading"
            multiline
            value={content.intro.title}
            onChange={(title) => onChange("intro", { title })}
          />
          <TextField
            label="Lanjutan heading"
            multiline
            value={content.intro.accent}
            onChange={(accent) => onChange("intro", { accent })}
          />
          <LinesField
            label="Daftar bidang kerja"
            value={content.intro.practice}
            onChange={(practice) => onChange("intro", { practice })}
          />
        </>
      );
    case "featured":
      return (
        <>
          <TextField
            label="Heading section"
            value={content.featured.eyebrow}
            onChange={(eyebrow) => onChange("featured", { eyebrow })}
          />
          <TextField
            label="Keterangan kolaborasi"
            value={content.featured.collaboration}
            onChange={(collaboration) =>
              onChange("featured", { collaboration })
            }
          />
          <LinesField
            label="Heading proyek unggulan"
            value={content.featured.title}
            onChange={(title) => onChange("featured", { title })}
          />
          <TextField
            label="Subjudul"
            value={content.featured.subtitle}
            onChange={(subtitle) => onChange("featured", { subtitle })}
          />
          <TextField
            label="Teks tombol detail"
            value={content.featured.detailsLabel}
            onChange={(detailsLabel) => onChange("featured", { detailsLabel })}
          />
          <p className="content-field-hint">
            Gambar, kategori, tahun, deskripsi, dan kredit proyek unggulan
            diatur melalui editor Proyek.
          </p>
        </>
      );
    case "work":
      return (
        <>
          <LinesField
            label="Heading section"
            value={content.work.title}
            onChange={(title) => onChange("work", { title })}
          />
          <TextField
            label="Deskripsi singkat"
            value={content.work.subtitle}
            onChange={(subtitle) => onChange("work", { subtitle })}
          />
          {Object.entries(content.work.filters).map(([key, value]) => (
            <TextField
              key={key}
              label={`Filter ${key}`}
              value={value}
              onChange={(text) =>
                onChange("work", {
                  filters: { ...content.work.filters, [key]: text },
                })
              }
            />
          ))}
          <TextField
            label="Label tombol detail"
            value={content.work.detailsLabel}
            onChange={(detailsLabel) => onChange("work", { detailsLabel })}
          />
          <TextField
            label="Catatan bawah daftar"
            multiline
            value={content.work.note}
            onChange={(note) => onChange("work", { note })}
          />
        </>
      );
    case "journal":
      return (
        <>
          <TextField
            label="Kredit publikasi"
            value={content.journal.credit}
            onChange={(credit) => onChange("journal", { credit })}
          />
          <TextField
            label="Periode"
            value={content.journal.period}
            onChange={(period) => onChange("journal", { period })}
          />
          <LinesField
            label="Heading"
            value={content.journal.title}
            onChange={(title) => onChange("journal", { title })}
          />
          <TextField
            label="Deskripsi"
            multiline
            value={content.journal.description}
            onChange={(description) => onChange("journal", { description })}
          />
          <TextField
            label="Label tautan liputan"
            value={content.journal.linkLabel}
            onChange={(linkLabel) => onChange("journal", { linkLabel })}
          />
          <p className="content-field-hint">
            Judul, tanggal, dan URL liputan dapat diedit pada proyek Photo
            Stories.
          </p>
        </>
      );
    case "about":
      return (
        <>
          <TextField
            label="Label section"
            value={content.about.eyebrow}
            onChange={(eyebrow) => onChange("about", { eyebrow })}
          />
          <LinesField
            label="Heading"
            value={content.about.title}
            onChange={(title) => onChange("about", { title })}
          />
          <TextField
            label="Deskripsi profil"
            multiline
            value={content.about.description}
            onChange={(description) => onChange("about", { description })}
          />
          <div className="editor-list-heading">Informasi profil</div>
          {content.about.facts.map((fact, index) => (
            <div className="editor-list-item" key={index}>
              <TextField
                label="Label"
                value={fact.label}
                onChange={(label) =>
                  onChange("about", {
                    facts: content.about.facts.map((item, i) =>
                      i === index ? { ...item, label } : item
                    ),
                  })
                }
              />
              <LinesField
                label="Isi"
                value={fact.lines}
                onChange={(lines) =>
                  onChange("about", {
                    facts: content.about.facts.map((item, i) =>
                      i === index ? { ...item, lines } : item
                    ),
                  })
                }
              />
              <button
                className="admin-delete"
                type="button"
                onClick={() =>
                  onChange("about", {
                    facts: content.about.facts.filter((_, i) => i !== index),
                  })
                }
              >
                Hapus informasi
              </button>
            </div>
          ))}
          <button
            className="admin-secondary"
            type="button"
            onClick={() =>
              onChange("about", {
                facts: [...content.about.facts, { label: "", lines: [""] }],
              })
            }
          >
            + Tambah informasi
          </button>
        </>
      );
    case "contact":
      return (
        <>
          <TextField
            label="Label section"
            value={content.contact.eyebrow}
            onChange={(eyebrow) => onChange("contact", { eyebrow })}
          />
          <LinesField
            label="Heading"
            value={content.contact.title}
            onChange={(title) => onChange("contact", { title })}
          />
          <TextField
            label="Label tautan sosial"
            value={content.contact.socialLabel}
            onChange={(socialLabel) => onChange("contact", { socialLabel })}
          />
          {content.contact.socials.map((social, index) => (
            <div className="editor-list-item" key={index}>
              <TextField
                label="Nama tautan"
                value={social.label}
                onChange={(label) =>
                  onChange("contact", {
                    socials: content.contact.socials.map((item, i) =>
                      i === index ? { ...item, label } : item
                    ),
                  })
                }
              />
              <TextField
                label="URL"
                value={social.url}
                onChange={(url) =>
                  onChange("contact", {
                    socials: content.contact.socials.map((item, i) =>
                      i === index ? { ...item, url } : item
                    ),
                  })
                }
              />
              <button
                className="admin-delete"
                type="button"
                onClick={() =>
                  onChange("contact", {
                    socials: content.contact.socials.filter(
                      (_, i) => i !== index
                    ),
                  })
                }
              >
                Hapus tautan
              </button>
            </div>
          ))}
          <button
            className="admin-secondary"
            type="button"
            onClick={() =>
              onChange("contact", {
                socials: [...content.contact.socials, { label: "", url: "" }],
              })
            }
          >
            + Tambah tautan
          </button>
        </>
      );
    case "footer":
      return (
        <>
          <TextField
            label="Nama copyright"
            value={content.footer.copyrightName}
            onChange={(copyrightName) => onChange("footer", { copyrightName })}
          />
          <TextField
            label="Catatan footer"
            value={content.footer.note}
            onChange={(note) => onChange("footer", { note })}
          />
          <TextField
            label="Tautan kembali ke atas"
            value={content.footer.topLink}
            onChange={(topLink) => onChange("footer", { topLink })}
          />
          <TextField
            label="Label tautan dashboard"
            value={content.footer.adminLink}
            onChange={(adminLink) => onChange("footer", { adminLink })}
          />
        </>
      );
  }
}

export function SiteContentEditor({
  content,
  onChange,
  section,
  onSelect,
}: {
  content: SiteContent;
  onChange: PatchSiteContent;
  section: SectionId;
  onSelect: (section: SectionId) => void;
}) {
  const [activePanel, setActivePanel] = useState<"content" | "appearance">(
    "content"
  );
  return (
    <div className="site-content-editor">
      <nav className="editor-section-nav" aria-label="Section halaman">
        {sectionIds.map((id) => (
          <button
            key={id}
            className={`editor-section-button${id === section ? " active" : ""}`}
            aria-pressed={id === section}
            type="button"
            onClick={() => onSelect(id)}
          >
            <span>{sectionLabels[id]}</span>
            <span aria-hidden="true">›</span>
          </button>
        ))}
      </nav>
      <div className="editor-section-content">
        <div className="editor-section-title">
          <h3>{sectionLabels[section]}</h3>
          <p>Ubah isi dan warna bagian ini.</p>
        </div>
        <div className="editor-panel-tabs" aria-label="Pengaturan section">
          <button
            type="button"
            aria-pressed={activePanel === "content"}
            className={activePanel === "content" ? "active" : ""}
            onClick={() => setActivePanel("content")}
          >
            Konten
          </button>
          <button
            type="button"
            aria-pressed={activePanel === "appearance"}
            className={activePanel === "appearance" ? "active" : ""}
            onClick={() => setActivePanel("appearance")}
          >
            Warna & tampilan
          </button>
        </div>
        {activePanel === "content" ? (
          <fieldset className="editor-group">
            <legend className="sr-only">Konten</legend>
            <div className="editor-fields">
              <SectionFields
                content={content}
                onChange={onChange}
                section={section}
              />
            </div>
          </fieldset>
        ) : (
          <AppearanceEditor
            content={content}
            section={section}
            onChange={onChange}
          />
        )}
      </div>
    </div>
  );
}
