"use client";
import { useState, useEffect } from "react";
import { db, storage } from "@/lib/firebase";
import { doc, getDoc, addDoc, collection } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";

export default function CompanyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const today = new Date().toISOString().split("T")[0];
  
  const [company, setCompany] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [patientImg, setPatientImg] = useState<File | null>(null);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const load = async () => {
      const compSnap = await getDoc(doc(db, "companies", id as string));
      setCompany({ id: compSnap.id, ...compSnap.data() });

      const statsSnap = await getDoc(doc(db, "companies", id as string, "dailyStats", today));
      if (statsSnap.exists()) setStats(statsSnap.data());
    };
    load();
  }, [id]);

  const handleBuyToken = async () => {
    if (!patientImg) return alert("Upload patient image");
    if (!stats.isActive || stats.currentToken >= stats.maxTokens) return alert("Tokens unavailable");

    setBooking(true);
    // Upload Image
    const storageRef = ref(storage, `patients/${user!.uid}/${Date.now()}`);
    await uploadBytesResumable(storageRef, patientImg);
    const patientImgUrl = await getDownloadURL(storageRef);

    // Calculate estimated time
    const tokenNumber = stats.currentToken + 1;
    const minutesToWait = (tokenNumber - stats.currentToken) * stats.timePerToken; 
    const estimatedTime = new Date(Date.now() + minutesToWait * 60000).toLocaleTimeString();

    // Book Token
    await addDoc(collection(db, "companies", id as string, "bookedTokens"), {
      userId: user!.uid,
      userName: user!.displayName,
      userPhoto: user!.photoURL,
      userEmail: user!.email,
      patientImage: patientImgUrl,
      tokenNumber,
      estimatedTime,
      status: "waiting",
      createdAt: new Date()
    });

    alert(`Token Booked! Your number is ${tokenNumber}. Est Time: ${estimatedTime}`);
    setBooking(false);
  };

  if (!company) return <div>Loading...</div>;

  return (
    <div className="p-4 max-w-lg mx-auto space-y-4">
      <h1 className="text-2xl font-bold">{company.name}</h1>
      <p>Timings: {company.timings}</p>
      
      {/* Map Embed */}
      <iframe
        width="100%" height="250" frameBorder="0" scrolling="no"
        src={`https://www.openstreetmap.org/export/embed.html?bbox=${company.location.lng-0.01},${company.location.lat-0.01},${company.location.lng+0.01},${company.location.lat+0.01}&layer=mapnik`}
      />

      {/* Token Info */}
      <div className="bg-gray-100 p-4 rounded">
        <p>Status: <span className={`font-bold ${stats?.isActive ? 'text-green-600' : 'text-red-600'}`}>{stats?.isActive ? "Accepting Tokens" : "Stopped"}</span></p>
        {stats && <p>Tokens: {stats.currentToken} / {stats.maxTokens}</p>}
      </div>

      {/* Buy Token Form */}
      <div className="border-t pt-4">
        <h3 className="font-bold mb-2">Buy Token</h3>
        <input type="file" accept="image/*" onChange={e => setPatientImg(e.target.files?.[0] || null)} className="mb-2" />
        <button 
          onClick={handleBuyToken} 
          disabled={booking || !stats?.isActive}
          className="w-full bg-blue-600 text-white p-3 rounded disabled:bg-gray-400"
        >
          {booking ? "Processing..." : "Get Token"}
        </button>
      </div>
    </div>
  );
}