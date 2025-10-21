"use client";
import { useState } from "react";
import FirebasePhoneForm from "@/components/FirebasePhoneForm";

export default function Page() {
  const [token, setToken] = useState("");
  const [wallet, setWallet] = useState("");
  const [msg, setMsg] = useState("");

  const handleVerified = (idToken: string) => setToken(idToken);

  const claimFaucet = async () => {
    const res = await fetch("/api/faucet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token, walletAddress: wallet }),
    });
    const data = await res.json();
    setMsg(data.message || data.error);
  };

  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <h1 className="text-3xl font-bold text-blue-600">Portal Bethel-X Faucet</h1>
      <p className="text-gray-600 text-center max-w-md">
        Receba seu incentivo inicial de <b>1000 Bethel-X</b> após validar seu número de celular.
      </p>
      <FirebasePhoneForm onVerified={handleVerified} />
      {token && (
        <div className="flex flex-col items-center mt-4">
          <input
            className="p-2 border rounded text-gray-800 w-64"
            placeholder="Sua carteira BNB"
            value={wallet}
            onChange={(e) => setWallet(e.target.value)}
          />
          <button
            onClick={claimFaucet}
            className="mt-3 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Receber 1000 BX
          </button>
        </div>
      )}
      {msg && <p className="mt-4 text-blue-500 font-medium">{msg}</p>}
    </div>
  );
}
