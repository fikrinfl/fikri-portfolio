import type { SiteContent } from "../data/site-content";

export type PatchSiteContent = <K extends keyof SiteContent>(
  section: K,
  values: Partial<SiteContent[K]>
) => void;

function linesToText(lines: string[]) {
  return lines.join("\n");
}

function textToLines(value: string) {
  return value.split("\n");
}

function TextField({
  label,
  min,
  max,
  onChange,
  type = "text",
  value,
}: {
  label: string;
  max?: number;
  min?: number;
  onChange: (value: string) => void;
  type?: "number" | "text" | "url";
  value: number | string;
}) {
  return (
    <label>
      {label}
      <input
        max={max}
        min={min}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        value={value}
      />
    </label>
  );
}

function TextAreaField({
  className,
  hint,
  label,
  onChange,
  rows = 3,
  value,
}: {
  className?: string;
  hint?: string;
  label: string;
  onChange: (value: string) => void;
  rows?: number;
  value: string;
}) {
  return (
    <label className={className}>
      {label}
      {hint && <span className="content-field-hint">{hint}</span>}
      <textarea
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        value={value}
      />
    </label>
  );
}

export function SiteContentEditor({
  content,
  onChange,
}: {
  content: SiteContent;
  onChange: PatchSiteContent;
}) {
  return (
    <div className="site-content-editor">
      <p className="admin-content-help">
        Ubah teks dan tautan setiap bagian di bawah. Baris terpisah ditulis di
        baris baru; perubahan baru tayang setelah diterbitkan.
      </p>

      <fieldset className="content-section">
        <legend>01 / HEADER</legend>
        <div className="form-grid">
          <TextField
            label="Nama di header"
            onChange={(brand) => onChange("header", { brand })}
            value={content.header.brand}
          />
          <TextField
            label="Status ketersediaan"
            onChange={(availability) => onChange("header", { availability })}
            value={content.header.availability}
          />
          <TextField
            label="Label navigasi Karya"
            onChange={(work) =>
              onChange("header", {
                nav: { ...content.header.nav, work },
              })
            }
            value={content.header.nav.work}
          />
          <TextField
            label="Label navigasi Tentang"
            onChange={(about) =>
              onChange("header", {
                nav: { ...content.header.nav, about },
              })
            }
            value={content.header.nav.about}
          />
          <TextField
            label="Label navigasi Kontak"
            onChange={(contact) =>
              onChange("header", {
                nav: { ...content.header.nav, contact },
              })
            }
            value={content.header.nav.contact}
          />
        </div>
      </fieldset>

      <fieldset className="content-section">
        <legend>02 / HERO</legend>
        <div className="form-grid">
          <TextAreaField
            label="Koordinat atau baris kecil"
            onChange={(value) =>
              onChange("hero", { coordinates: textToLines(value) })
            }
            rows={2}
            value={linesToText(content.hero.coordinates)}
          />
          <TextField
            label="Label arsip"
            onChange={(archive) => onChange("hero", { archive })}
            value={content.hero.archive}
          />
          <TextField
            label="Kalimat pengantar"
            onChange={(eyebrow) => onChange("hero", { eyebrow })}
            value={content.hero.eyebrow}
          />
          <TextAreaField
            label="Judul utama — satu baris per baris judul"
            onChange={(value) =>
              onChange("hero", { title: textToLines(value) })
            }
            rows={3}
            value={linesToText(content.hero.title)}
          />
          <TextField
            label="Nomor baris aksen, mulai dari 0"
            max={Math.max(0, content.hero.title.length - 1)}
            min={0}
            onChange={(value) =>
              onChange("hero", { accentLine: Number(value) || 0 })
            }
            type="number"
            value={content.hero.accentLine}
          />
          <TextField
            label="Nama"
            onChange={(name) => onChange("hero", { name })}
            value={content.hero.name}
          />
          <TextAreaField
            className="form-span"
            label="Deskripsi hero"
            onChange={(description) => onChange("hero", { description })}
            rows={3}
            value={content.hero.description}
          />
          <TextField
            label="Teks tombol ajakan"
            onChange={(cta) => onChange("hero", { cta })}
            value={content.hero.cta}
          />
          <TextField
            label="Path atau URL gambar"
            onChange={(image) => onChange("hero", { image })}
            value={content.hero.image}
          />
          <TextField
            label="Deskripsi gambar untuk aksesibilitas"
            onChange={(imageAlt) => onChange("hero", { imageAlt })}
            value={content.hero.imageAlt}
          />
          <TextAreaField
            label="Caption gambar — satu baris per baris"
            onChange={(value) =>
              onChange("hero", { imageCaption: textToLines(value) })
            }
            rows={2}
            value={linesToText(content.hero.imageCaption)}
          />
          <TextField
            label="Indeks gambar"
            onChange={(imageIndex) => onChange("hero", { imageIndex })}
            value={content.hero.imageIndex}
          />
        </div>
      </fieldset>

      <fieldset className="content-section">
        <legend>03 / TICKER</legend>
        <div className="form-grid">
          <TextAreaField
            className="form-span"
            hint="Satu kata atau frasa per baris."
            label="Kata-kata berjalan"
            onChange={(value) => onChange("ticker", textToLines(value))}
            rows={4}
            value={linesToText(content.ticker)}
          />
        </div>
      </fieldset>

      <fieldset className="content-section">
        <legend>04 / PRAKTIK KREATIF</legend>
        <div className="form-grid">
          <TextField
            label="Eyebrow section"
            onChange={(eyebrow) => onChange("intro", { eyebrow })}
            value={content.intro.eyebrow}
          />
          <TextField
            label="Nomor section"
            onChange={(index) => onChange("intro", { index })}
            value={content.intro.index}
          />
          <TextField
            label="Judul"
            onChange={(title) => onChange("intro", { title })}
            value={content.intro.title}
          />
          <TextField
            label="Kata judul beraksen"
            onChange={(accent) => onChange("intro", { accent })}
            value={content.intro.accent}
          />
          <TextField
            label="Label daftar praktik"
            onChange={(practiceLabel) => onChange("intro", { practiceLabel })}
            value={content.intro.practiceLabel}
          />
          <TextAreaField
            label="Daftar praktik — satu baris per item"
            onChange={(value) =>
              onChange("intro", { practice: textToLines(value) })
            }
            rows={3}
            value={linesToText(content.intro.practice)}
          />
          <TextField
            label="Label latar"
            onChange={(backgroundLabel) =>
              onChange("intro", { backgroundLabel })
            }
            value={content.intro.backgroundLabel}
          />
          <TextAreaField
            label="Daftar latar — satu baris per item"
            onChange={(value) =>
              onChange("intro", { background: textToLines(value) })
            }
            rows={3}
            value={linesToText(content.intro.background)}
          />
        </div>
      </fieldset>

      <fieldset className="content-section">
        <legend>05 / PILIHAN KARYA</legend>
        <div className="form-grid">
          <TextField
            label="Eyebrow section"
            onChange={(eyebrow) => onChange("featured", { eyebrow })}
            value={content.featured.eyebrow}
          />
          <TextField
            label="Keterangan kolaborasi"
            onChange={(collaboration) =>
              onChange("featured", { collaboration })
            }
            value={content.featured.collaboration}
          />
          <p className="content-field-hint form-span">
            Judul, gambar, deskripsi, dan kredit karya unggulan diatur dari tab
            Proyek. Tandai satu proyek sebagai pilihan.
          </p>
        </div>
      </fieldset>

      <fieldset className="content-section">
        <legend>06 / DAFTAR KARYA</legend>
        <div className="form-grid">
          <TextField
            label="Eyebrow section"
            onChange={(eyebrow) => onChange("work", { eyebrow })}
            value={content.work.eyebrow}
          />
          <TextAreaField
            label="Judul section — satu baris per baris judul"
            onChange={(value) =>
              onChange("work", { title: textToLines(value) })
            }
            rows={2}
            value={linesToText(content.work.title)}
          />
          {Object.entries(content.work.filters).map(([key, label]) => (
            <TextField
              key={key}
              label={`Label filter ${key}`}
              onChange={(value) =>
                onChange("work", {
                  filters: { ...content.work.filters, [key]: value },
                })
              }
              value={label}
            />
          ))}
          <TextField
            label="Petunjuk di bawah kartu"
            onChange={(note) => onChange("work", { note })}
            value={content.work.note}
          />
          <TextField
            label="Judul liputan foto"
            onChange={(journalHeading) => onChange("work", { journalHeading })}
            value={content.work.journalHeading}
          />
          <TextField
            label="Label periode liputan"
            onChange={(journalPeriod) => onChange("work", { journalPeriod })}
            value={content.work.journalPeriod}
          />
          <TextField
            label="Kredit liputan"
            onChange={(journalCredit) => onChange("work", { journalCredit })}
            value={content.work.journalCredit}
          />
        </div>
      </fieldset>

      <fieldset className="content-section">
        <legend>07 / TENTANG SAYA</legend>
        <div className="form-grid">
          <TextField
            label="Eyebrow section"
            onChange={(eyebrow) => onChange("about", { eyebrow })}
            value={content.about.eyebrow}
          />
          <TextAreaField
            label="Judul — satu baris per baris judul"
            onChange={(value) =>
              onChange("about", { title: textToLines(value) })
            }
            rows={3}
            value={linesToText(content.about.title)}
          />
          <TextAreaField
            className="form-span"
            label="Deskripsi"
            onChange={(description) => onChange("about", { description })}
            rows={4}
            value={content.about.description}
          />
          {content.about.facts.map((fact, index) => (
            <div className="content-list-item form-span" key={index}>
              <TextField
                label={`Label fakta ${index + 1}`}
                onChange={(label) =>
                  onChange("about", {
                    facts: content.about.facts.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, label } : item
                    ),
                  })
                }
                value={fact.label}
              />
              <TextAreaField
                label="Isi fakta — satu baris per baris"
                onChange={(value) =>
                  onChange("about", {
                    facts: content.about.facts.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, lines: textToLines(value) }
                        : item
                    ),
                  })
                }
                rows={2}
                value={linesToText(fact.lines)}
              />
              <button
                aria-label={`Hapus fakta ${fact.label || index + 1}`}
                className="admin-delete"
                onClick={() =>
                  onChange("about", {
                    facts: content.about.facts.filter(
                      (_, itemIndex) => itemIndex !== index
                    ),
                  })
                }
                type="button"
              >
                Hapus fakta
              </button>
            </div>
          ))}
          <button
            className="admin-secondary form-span"
            onClick={() =>
              onChange("about", {
                facts: [
                  ...content.about.facts,
                  { label: "Fakta baru", lines: [""] },
                ],
              })
            }
            type="button"
          >
            + Tambah fakta
          </button>
        </div>
      </fieldset>

      <fieldset className="content-section">
        <legend>08 / KONTAK</legend>
        <div className="form-grid">
          <TextField
            label="Eyebrow section"
            onChange={(eyebrow) => onChange("contact", { eyebrow })}
            value={content.contact.eyebrow}
          />
          <TextAreaField
            label="Judul — satu baris per baris judul"
            onChange={(value) =>
              onChange("contact", { title: textToLines(value) })
            }
            rows={2}
            value={linesToText(content.contact.title)}
          />
          <TextField
            label="Label tautan sosial"
            onChange={(socialLabel) => onChange("contact", { socialLabel })}
            value={content.contact.socialLabel}
          />
          {content.contact.socials.map((social, index) => (
            <div className="content-list-item form-span" key={index}>
              <TextField
                label={`Nama tautan ${index + 1}`}
                onChange={(label) =>
                  onChange("contact", {
                    socials: content.contact.socials.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, label } : item
                    ),
                  })
                }
                value={social.label}
              />
              <TextField
                label="URL"
                onChange={(url) =>
                  onChange("contact", {
                    socials: content.contact.socials.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, url } : item
                    ),
                  })
                }
                type="url"
                value={social.url}
              />
              <button
                aria-label={`Hapus tautan ${social.label || index + 1}`}
                className="admin-delete"
                onClick={() =>
                  onChange("contact", {
                    socials: content.contact.socials.filter(
                      (_, itemIndex) => itemIndex !== index
                    ),
                  })
                }
                type="button"
              >
                Hapus tautan
              </button>
            </div>
          ))}
          <button
            className="admin-secondary form-span"
            onClick={() =>
              onChange("contact", {
                socials: [...content.contact.socials, { label: "", url: "" }],
              })
            }
            type="button"
          >
            + Tambah tautan
          </button>
        </div>
      </fieldset>

      <fieldset className="content-section">
        <legend>09 / FOOTER</legend>
        <div className="form-grid">
          <TextField
            label="Nama copyright"
            onChange={(copyrightName) => onChange("footer", { copyrightName })}
            value={content.footer.copyrightName}
          />
          <TextField
            label="Catatan footer"
            onChange={(note) => onChange("footer", { note })}
            value={content.footer.note}
          />
          <TextField
            label="Label tautan kembali ke atas"
            onChange={(topLink) => onChange("footer", { topLink })}
            value={content.footer.topLink}
          />
          <TextField
            label="Label tautan dashboard"
            onChange={(adminLink) => onChange("footer", { adminLink })}
            value={content.footer.adminLink}
          />
        </div>
      </fieldset>
    </div>
  );
}
