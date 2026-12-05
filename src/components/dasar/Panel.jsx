export default function Panel({ judul, keterangan, aksi, as: Tag = 'section', className = '', children }) {
  return (
    <Tag className={`bg-permukaan border border-garis rounded-panel ${className}`}>
      {(judul || aksi) && (
        <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            {judul && <h2 className="text-lg font-bold text-tinta">{judul}</h2>}
            {keterangan && <p className="mt-1 text-sm text-tinta-lembut">{keterangan}</p>}
          </div>
          {aksi && <div className="flex shrink-0 flex-wrap gap-2">{aksi}</div>}
        </header>
      )}
      <div className="p-5 sm:p-6">{children}</div>
    </Tag>
  );
}
