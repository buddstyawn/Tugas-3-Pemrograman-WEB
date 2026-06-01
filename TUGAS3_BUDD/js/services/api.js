const STORAGE_KEY = 'sitta_bahan_ajar_data';

window.SITTA_API = {
    /**
     * Loads the application data.
     * Attempts to read from LocalStorage first. If not found, fetches from the JSON file.
     * @returns {Promise<Object>}
     */
    async loadData() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Error parsing stored data, resetting...', e);
            }
        }
        
        // Fetch from external json
        try {
            const response = await fetch('data/dataBahanAjar.json');
            if (!response.ok) {
                throw new Error('Gagal memuat file JSON data dummy.');
            }
            const data = await response.json();
            this.saveData(data);
            return data;
        } catch (error) {
            console.error('Error fetching dataBahanAjar.json:', error);
            // Return fallback structure if both fail
            return {
                upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
                kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
                pengirimanList: [
                    { kode: "JNE-REG", nama: "JNE Regular (3-5 hari)" },
                    { kode: "JNE-EXP", nama: "JNE Express (1-2 hari)" }
                ],
                paket: [
                    { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116", "EKMA4115"], harga: 125000 },
                    { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201", "FISIP4001"], harga: 135000 }
                ],
                stok: [],
                trackingList: []
            };
        }
    },

    /**
     * Saves the application data state to LocalStorage.
     * @param {Object} data 
     */
    saveData(data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
};
