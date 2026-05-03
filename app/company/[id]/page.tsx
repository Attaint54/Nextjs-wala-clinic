"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, collection, getDocs, updateDoc } from "firebase/firestore";
import { useAuth } from "@/app/context/AuthContext";
import { useParams } from "next/navigation";

export default function TokenDashboard() {
  const { id } = useParams() ;
  const { user } = useAuth();
  const today = new Date().toISOString().split("T")[0];
  
  const [settings, setSettings] = useState({ maxTokens: 0, currentToken: 0, timePerToken: 10, isActive: true });
  const [bookings, setBookings] = useState<any[]>([]);

  const loadDashboard = async () => {
    // Get or Create Daily Stats
    const statsRef = doc(db, "companies", id as string, "dailyStats", today);
    let statsSnap = await getDoc(statsRef);
    if (!statsSnap.exists()) {
      await setDoc(statsRef, { maxTokens: 0, currentToken: 0, timePerToken: 10, isActive: true });
      statsSnap = await getDoc(statsRef);
    }
    setSettings(statsSnap.data());

    // Get Booked Tokens
    const bookingSnap = await getDocs(collection(db, "companies", id as string, "bookedTokens"));
    setBookings(bookingSnap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  useEffect(() => { loadDashboard(); }, [id, today]);

  const updateSettings = async (field: string, value: any) => {
    await updateDoc(doc(db, "companies", id as string, "dailyStats", today), { [field]: value });
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const markDone = async (tokenId: string) => {
    await updateDoc(doc(db, "companies", id as string, "bookedTokens", tokenId), { status: "done" });
    await updateSettings("currentToken", settings.currentToken + 1);
    loadDashboard();
  };

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Token Dashboard</h1>

      {/* Settings */}
      <div className="bg-gray-100 p-4 rounded space-y-4">
        <div className="flex items-center gap-4">
          <label className="font-semibold">Allow Tokens Today:</label>
          <input type="checkbox" checked={settings.isActive} onChange={e => updateSettings("isActive", e.target.checked)} />
        </div>
        <div className="flex gap-4">
          <div>
            <label className="block text-sm">Max Tokens</label>
            <input type="number" value={settings.maxTokens} onChange={e => updateSettings("maxTokens", parseInt(e.target.value))} className="border p-2 w-24" />
          </div>
          <div>
            <label className="block text-sm">Minutes per Token</label>
            <input type="number" value={settings.timePerToken} onChange={e => updateSettings("timePerToken", parseInt(e.target.value))} className="border p-2 w-24" />
          </div>
        </div>
        <p className="text-sm text-gray-600">Current Serving: {settings.currentToken} / {settings.maxTokens}</p>
      </div>

      {/* Bookings List */}
      <h2 className="font-bold text-xl">Active Bookings</h2>
      <ul className="space-y-3">
        {bookings.filter(b => b.status === "waiting").map(b => (
          <li key={b.id} className="flex items-center justify-between border p-4 rounded shadow-sm">
            <div className="flex items-center gap-3">
              <img src={b.userPhoto} className="w-10 h-10 rounded-full" />
              <div>
                <p className="font-semibold">{b.userName}</p>
                <p className="text-xs text-gray-500">{b.userEmail} - Est: {b.estimatedTime}</p>
                <img src={b.patientImage} className="w-16 h-16 mt-2 rounded object-cover" />
              </div>
            </div>
            <button onClick={() => markDone(b.id)} className="bg-green-500 text-white px-4 py-2 rounded">Done</button>
          </li>
        ))}
      </ul>
    </div>
  );
}