import { NextResponse } from "next/server";
import Web3 from "web3";
import crypto from "crypto";
import admin from "@/lib/firebaseAdmin";
import { supabaseServer } from "@/lib/supabaseServer";
const TOKEN_ABI = [
  { constant: false, inputs: [{ name: "_to", type: "address" }, { name: "_value", type: "uint256" }], name: "transfer", outputs: [{ name: "", type: "bool" }], type: "function" },
];
function hashPhone(phone: string): string {
  const secret = process.env.PHONE_HASH_SECRET!;
  return crypto.createHmac("sha256", secret).update(phone).digest("hex");
}
export async function POST(req: Request) {
  try {
    const { idToken, walletAddress } = await req.json();
    if (!idToken || !walletAddress) return NextResponse.json({ error: "Parâmetros ausentes." }, { status: 400 });
    const decoded = await admin.auth().verifyIdToken(idToken);
    const phone = decoded.phone_number;
    const uid = decoded.uid;
    if (!phone) return NextResponse.json({ error: "Telefone não verificado." }, { status: 401 });
    const phoneHash = hashPhone(phone);
    const { data: existing } = await supabaseServer.from("claims").select("id").eq("phone_hash", phoneHash).single();
    if (existing) return NextResponse.json({ error: "Número já recebeu faucet." }, { status: 409 });
    const web3 = new Web3(process.env.BSC_RPC_URL!);
    const contract = new web3.eth.Contract(TOKEN_ABI, process.env.TOKEN_CONTRACT_ADDRESS!);
    const account = web3.eth.accounts.privateKeyToAccount(process.env.PRIVATE_KEY!);
    web3.eth.accounts.wallet.add(account);
    const amount = web3.utils.toWei("1000", "ether");
    const gasPrice = await web3.eth.getGasPrice();
    const tx = await contract.methods.transfer(walletAddress, amount).send({ from: account.address, gas: 100000, gasPrice });
    await supabaseServer.from("claims").insert({ user_id: uid, phone_hash: phoneHash, wallet_address: walletAddress, amount: 1000, tx_hash: tx.transactionHash });
    return NextResponse.json({ message: "💧 Faucet enviado com sucesso!", tx_hash: tx.transactionHash, explorer: `https://bscscan.com/tx/${tx.transactionHash}` });
  } catch (error) {
    console.error("Erro no faucet:", error);
    return NextResponse.json({ error: "Falha ao processar faucet." }, { status: 500 });
  }
}
