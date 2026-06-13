export function formatDateIndonesia(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function terbilangRupiah(amount: number): string {
  if (amount === 0) return "Nol rupiah";
  const bilangan = [
    "",
    "satu",
    "dua",
    "tiga",
    "empat",
    "lima",
    "enam",
    "tujuh",
    "delapan",
    "sembilan",
  ];
  const satuan = ["", "ribu", "juta", "miliar", "triliun"];

  function terbilang(n: number): string {
    if (n === 0) return "";
    if (n < 10) return bilangan[n];
    if (n < 20) return n === 10 ? "sepuluh" : bilangan[n - 10] + " belas";
    if (n < 100)
      return bilangan[Math.floor(n / 10)] + " puluh " + terbilang(n % 10);
    if (n < 1000)
      return bilangan[Math.floor(n / 100)] + " ratus " + terbilang(n % 100);
    for (let i = 1; i < satuan.length; i++) {
      const divider = Math.pow(1000, i);
      if (n < divider * 1000) {
        return (
          terbilang(Math.floor(n / divider)) +
          " " +
          satuan[i] +
          " " +
          terbilang(n % divider)
        );
      }
    }
    return "";
  }

  const result = terbilang(Math.floor(amount));
  return result.trim() + " rupiah";
}
