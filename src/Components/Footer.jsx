export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="print:hidden border-t border-[#e5e4e7] bg-[#13110C] px-4 md:px-8 py-3 flex items-center justify-center">
      <p className="text-[11px] text-text">
        © {year}{" "}
        <span className="font-semibold text-[#b8860b]">Dhanalakshmi Jewellers</span>
        {" "}| All rights reserved.
      </p>
    </footer>
  );
}