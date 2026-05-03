"use client";
import { useState } from "react";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { useAuth } from "@/app/context/AuthContext";

export default function CompanyModal({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [since, setSince] = useState("");
  const [timings, setTimings] = useState("");
  const [addressQuery, setAddressQuery] = useState("");
  const [places, setPlaces] = useState<any[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<any>(null);
  const [certs, setCerts] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  // Foursquare Search
  const searchAddress = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setAddressQuery(q);
    if (q.length < 3) return;
    const res = await fetch(`https://api.foursquare.com/v3/places/search?query=${q}&limit=5`, {
      headers: { Authorization: process.env.NEXT_PUBLIC_FOURSQUARE_API_KEY! }
    });
    const data = await res.json();
    setPlaces(data.results);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlace) return alert("Select an address");
    setLoading(true);

    // Upload Certificates
    const certURLs: string[] = [];
    for (let i = 0; i < Math.min(certs.length, 3); i++) {
      const storageRef = ref(storage, `certs/${user!.uid}/${Date.now()}_${i}`);
      await uploadBytesResumable(storageRef, certs[i]);
      certURLs.push(await getDownloadURL(storageRef));
    }

    // Save Company
    await addDoc(collection(db, "companies"), {
      ownerId: user!.uid,
      name, since, timings, certURLs,
      address: selectedPlace.location.formatted_address,
      location: { lat: selectedPlace.geocodes.main.latitude, lng: selectedPlace.geocodes.main.longitude }
    });
    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4">
        <h2 className="text-xl font-bold">Add Company</h2>
        
        <input required placeholder="Company Name" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded" />
        <input required type="date" placeholder="Since" value={since} onChange={e => setSince(e.target.value)} className="w-full p-2 border rounded" />
        <input required placeholder="Timings (e.g., 9AM - 5PM)" value={timings} onChange={e => setTimings(e.target.value)} className="w-full p-2 border rounded" />
        
        <div>
          <label className="block mb-1 text-sm">Certificates (Max 3)</label>
          <input type="file" accept="image/*" multiple onChange={e => setCerts(Array.from(e.target.files || []))} className="w-full p-2 border rounded" />
        </div>

        {/* Foursquare Address Search */}
        <div>
          <label className="block mb-1 text-sm">Search Address</label>
          <input value={addressQuery} onChange={searchAddress} className="w-full p-2 border rounded" />
          {places.length > 0 && (
            <ul className="border mt-1 max-h-40 overflow-y-auto bg-white absolute z-10 w-full">
              {places.map(p => (
                <li key={p.fsq_id} onClick={() => { setSelectedPlace(p); setPlaces([]); setAddressQuery(p.location.formatted_address); }} className="p-2 hover:bg-gray-100 cursor-pointer border-b text-sm">
                  {p.name} - {p.location.formatted_address}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Simple Map Preview (Using iframe for simplicity in boilerplate) */}
        {selectedPlace && (
          <iframe
            width="100%" height="200" frameBorder="0" scrolling="no" marginHeight={0} marginWidth={0}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedPlace.geocodes.main.longitude-0.005},${selectedPlace.geocodes.main.latitude-0.005},${selectedPlace.geocodes.main.longitude+0.005},${selectedPlace.geocodes.main.latitude+0.005}&layer=mapnik`}
          />
        )}

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="flex-1 p-2 bg-gray-200 rounded">Cancel</button>
          <button type="submit" disabled={loading} className="flex-1 p-2 bg-blue-600 text-white rounded">
            {loading ? "Saving..." : "Save Company"}
          </button>
        </div>
      </form>
    </div>
  );
}