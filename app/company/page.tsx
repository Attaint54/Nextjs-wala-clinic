"use client";
import { useState, useEffect } from "react";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc, query, where, getDocs } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";
import CompanyModal from "./CompanyModal";

interface Company { id: string; name: string; }

export default function CompanyPage() {
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [showModal, setShowModal] = useState(false);

  const fetchCompanies = async () => {
    if (!user) return;
    const q = query(collection(db, "companies"), where("ownerId", "==", user.uid));
    const snapshot = await getDocs(q);
    setCompanies(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Company)));
  };

  useEffect(() => { fetchCompanies(); }, [user]);

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Companies</h1>
        <button onClick={() => setShowModal(true)} className="bg-blue-500 text-white p-2 rounded">+ Add</button>
      </div>
      
      {companies.length === 0 ? <p>No companies added yet.</p> : 
        <ul className="space-y-3">
          {companies.map(c => (
            <li key={c.id} className="p-4 border rounded shadow">
              <Link href={`/company/${c.id}`} className="text-xl font-semibold text-blue-600">{c.name}</Link>
            </li>
          ))}
        </ul>
      }

      {showModal && <CompanyModal onClose={() => { setShowModal(false); fetchCompanies(); }} />}
    </div>
  );
}