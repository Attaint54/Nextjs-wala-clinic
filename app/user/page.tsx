"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import Link from "next/link";

export default function UserSearch() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    const fetchCompanies = async () => {
      const q = query(collection(db, "companies"), where("name", ">=", search), where("name", "<=", search + '\uf8ff'));
      const snap = await getDocs(q);
      setResults(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    };
    if (search.length > 2) fetchCompanies();
    else setResults([]);
  }, [search]);

  return (
    <div className="p-4 max-w-lg mx-auto">
      <input 
        placeholder="Search for companies..." 
        value={search} 
        onChange={e => setSearch(e.target.value)} 
        className="w-full p-3 border rounded shadow mb-4"
      />
      <ul className="space-y-3">
        {results.map(c => (
          <li key={c.id} className="p-4 border rounded">
            <Link href={`/user/${c.id}`}>
              <h2 className="text-lg font-bold text-blue-600">{c.name}</h2>
              <p className="text-sm text-gray-500">{c.timings}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}