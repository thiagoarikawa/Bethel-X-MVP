"use client";
import { useState } from "react";
import { auth } from "@/lib/firebaseClient";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";

export default function FirebasePhoneForm({ onVerified }: { onVerified: (token: string) => void }) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmResult, setConfirmResult] = useState<any>(null);
  const [stage, setStage] = useState<"phone" | "otp">("phone");

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", { size: "invisible" });
    }
  };

  const sendOtp = async () => {
    setupRecaptcha();
    const verifier = window.recaptchaVerifier;
    const result = await signInWithPhoneNumber(auth, phone, verifier);
    setConfirmResult(result);
    setStage("otp");
  };

  const verifyOtp = async () => {
    const userCred = await confirmResult.confirm(otp);
    const token = await userCred.user.getIdToken();
    onVerified(token);
  };

  return (
    <div className="p-4 border rounded-xl bg-white shadow w-full max-w-sm">
      {stage === "phone" && (
        <>
          <input className="w-full p-2 border rounded mb-2" placeholder="+55XXXXXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button onClick={sendOtp} className="w-full bg-blue-600 text-white py-2 rounded">Enviar SMS</button>
          <div id="recaptcha-container"></div>
        </>
      )}
      {stage === "otp" && (
        <>
          <input className="w-full p-2 border rounded mb-2" placeholder="Código de 6 dígitos" value={otp} onChange={(e) => setOtp(e.target.value)} />
          <button onClick={verifyOtp} className="w-full bg-blue-400 text-white py-2 rounded">Verificar</button>
        </>
      )}
    </div>
  );
}
