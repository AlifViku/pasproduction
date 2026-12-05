import { Logo } from '../dasar';

// Kerangka halaman masuk, daftar, lupa password, dan reset password.
export default function KerangkaAkun({ judul, keterangan, lebar = 'max-w-md', bawah, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-latar">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 justify-center px-4 pb-16 pt-6 sm:items-center sm:pt-10">
        <div className={`w-full ${lebar}`}>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{judul}</h1>
          {keterangan && <p className="mt-2 text-tinta-lembut">{keterangan}</p>}
          <div className="mt-8 rounded-panel border border-garis bg-permukaan p-5 sm:p-7">{children}</div>
          {bawah && <div className="mt-6 text-center text-[15px] text-tinta-lembut">{bawah}</div>}
        </div>
      </main>
    </div>
  );
}
