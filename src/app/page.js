"use client";
import React, { useState, useEffect } from "react";
import Script from "next/script";

export default function BetterLifePage() {
  const [nama, setNama] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [layanan, setLayanan] = useState("");
  const [slotWaktu, setSlotWaktu] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [lastToken, setLastToken] = useState("");
  const [slotTerisi, setSlotTerisi] = useState([]);

  const daftarLayanan = ["Nutrisi", "Mental Health", "Kebugaran"];
  const daftarSlot = [
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "13:00",
    "14:00",
    "15:00",
  ];

  useEffect(() => {
    const simpanSlot = JSON.parse(localStorage.getItem("bookedSlots")) || [];
    setSlotTerisi(simpanSlot);
  }, []);

  const handleBooking = async () => {
    setIsProcessing(true);
    setStatusMessage("Sedang memproses pesanan...");

    const data = {
      id: `BL-${Math.floor(Math.random() * 100000)}`,
      productName: `Konsultasi ${layanan} (${slotWaktu}) - Tgl ${tanggal}`,
      price: 200000,
      customerName: nama,
    };

    try {
      const response = await fetch("/api/tokenizer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.token) {
        setLastToken(result.token);

        // FITUR BARU: Peringatan SweetAlert sebelum buka Midtrans
        Swal.fire({
          title: "PENTING!",
          text: "Mohon untuk tidak menutup jendela pembayaran sebelum proses selesai sepenuhnya agar Anda otomatis kembali ke website BetterLife.",
          icon: "warning",
          confirmButtonText: "Saya Mengerti",
          confirmButtonColor: "#2563eb",
        }).then(() => {
          window.snap.pay(result.token, {
            onSuccess: (result) => {
              const slotBaru = `${tanggal}_${slotWaktu}`;
              const daftarTerbaru = [...slotTerisi, slotBaru];
              setSlotTerisi(daftarTerbaru);
              localStorage.setItem(
                "bookedSlots",
                JSON.stringify(daftarTerbaru),
              );

              setStatusMessage("Pembayaran Berhasil! Mengarahkan kembali...");
              setIsProcessing(false);
              setTimeout(() => {
                window.location.href = "/";
              }, 2000);
            },
            onPending: () => {
              setStatusMessage("Menunggu pembayaran...");
              setIsProcessing(false);
            },
            onError: () => {
              setStatusMessage("Pembayaran gagal.");
              setIsProcessing(false);
            },
            onClose: () => {
              setStatusMessage("Jendela pembayaran ditutup.");
              setIsProcessing(false);
            },
          });
        });
      }
    } catch (err) {
      setStatusMessage("Terjadi kesalahan koneksi.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-black">
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
      />
      {/* Script SweetAlert2 */}
      <Script src="https://cdn.jsdelivr.net/npm/sweetalert2@11" />

      <div className="max-w-md mx-auto bg-white shadow-xl rounded-3xl p-8 border border-slate-100">
        <h1 className="text-3xl font-extrabold text-blue-600 mb-1">
          BetterLife
        </h1>
        <p className="text-slate-500 mb-8 text-sm">
          Booking Konsultasi Kesehatan
        </p>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Nama Lengkap"
            className="w-full p-3 border rounded-xl"
            onChange={(e) => setNama(e.target.value)}
          />
          <input
            type="date"
            className="w-full p-3 border rounded-xl text-black"
            onChange={(e) => setTanggal(e.target.value)}
          />

          <p className="font-bold text-sm text-slate-700">Pilih Layanan:</p>
          <div className="flex flex-wrap gap-2">
            {daftarLayanan.map((item) => (
              <button
                key={item}
                onClick={() => setLayanan(item)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  layanan === item
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="font-bold text-sm text-slate-700 mt-4 mb-2">
            Pilih Jam Konsultasi:
          </p>
          <div className="grid grid-cols-2 gap-3 mb-6">
            {daftarSlot.map((slot) => {
              const idSlotCek = `${tanggal}_${slot}`;
              const apakahPenuh = slotTerisi.includes(idSlotCek);
              return (
                <button
                  key={slot}
                  type="button"
                  disabled={apakahPenuh || !tanggal}
                  onClick={() => setSlotWaktu(slot)}
                  className={`p-3 rounded-xl border-2 transition-all text-xs font-bold ${
                    apakahPenuh
                      ? "bg-slate-200 border-slate-200 text-slate-400 cursor-not-allowed"
                      : slotWaktu === slot
                        ? "bg-blue-600 text-white border-blue-600 shadow-lg scale-105"
                        : "bg-white border-slate-100 hover:border-blue-300 text-slate-600"
                  }`}
                >
                  {slot} {apakahPenuh && "(Penuh)"}
                </button>
              );
            })}
          </div>

          {statusMessage && (
            <div
              className={`p-3 rounded-lg text-xs font-bold mb-4 ${
                statusMessage.includes("Berhasil")
                  ? "bg-green-100 text-green-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {statusMessage}
            </div>
          )}

          {statusMessage.includes("Menunggu") && lastToken && (
            <button
              onClick={() => {
                // Pop-up juga ditambahkan pada fitur Lupa VA
                Swal.fire({
                  title: "PENGINGAT!",
                  text: "Mohon selesaikan proses di jendela pembayaran dan jangan ditutup sembarangan agar data tersimpan dengan benar.",
                  icon: "info",
                  confirmButtonText: "Buka Pembayaran",
                  confirmButtonColor: "#ea580c",
                }).then((result) => {
                  window.snap.pay(lastToken, {
                    onSuccess: () => {
                      const slotBaru = `${tanggal}_${slotWaktu}`;
                      const daftarTerbaru = [...slotTerisi, slotBaru];
                      setSlotTerisi(daftarTerbaru);
                      localStorage.setItem(
                        "bookedSlots",
                        JSON.stringify(daftarTerbaru),
                      );
                      setStatusMessage("Pembayaran Berhasil!");
                      setTimeout(() => {
                        window.location.href = "/";
                      }, 2000);
                    },
                    onPending: () => {
                      setStatusMessage(
                        "Menunggu pembayaran... Silakan selesaikan transfer Anda.",
                      );
                    },
                    onClose: () => {
                      console.log("Jendela VA ditutup");
                    },
                  });
                });
              }}
              className="w-full mt-2 py-3 px-4 bg-orange-100 text-orange-700 rounded-xl font-bold text-xs border border-orange-200 hover:bg-orange-200 transition-all"
            >
              ⚠️ Klik di sini jika lupa mencatat nomor Virtual Account
            </button>
          )}

          <button
            onClick={handleBooking}
            disabled={
              !nama || !tanggal || !layanan || !slotWaktu || isProcessing
            }
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold mt-4 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-lg"
          >
            {isProcessing ? "Mohon Tunggu..." : "Konfirmasi & Bayar"}
          </button>
        </div>
      </div>
    </div>
  );
}
