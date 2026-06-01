const { createApp } = Vue;

createApp({
    data() {
        return {
            // Master Data
            upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
            kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
            
            // App State
            stok: [
                { kode: "EKMA4116", judul: "Pengantar Manajemen", kategori: "MK Wajib", upbjj: "Jakarta", lokasiRak: "R1-A3", harga: 65000, qty: 28, safety: 20, catatanHTML: "<em>Edisi 2024, cetak ulang</em>" },
                { kode: "EKMA4115", judul: "Pengantar Akuntansi", kategori: "MK Wajib", upbjj: "Jakarta", lokasiRak: "R1-A4", harga: 60000, qty: 7, safety: 15, catatanHTML: "<strong>Cover baru</strong>" },
                { kode: "BIOL4201", judul: "Biologi Umum (Praktikum)", kategori: "Praktikum", upbjj: "Surabaya", lokasiRak: "R3-B2", harga: 80000, qty: 12, safety: 10, catatanHTML: "Butuh <u>pendingin</u> untuk kit basah" },
                { kode: "FISIP4001", judul: "Dasar-Dasar Sosiologi", kategori: "MK Pilihan", upbjj: "Makassar", lokasiRak: "R2-C1", harga: 55000, qty: 2, safety: 8, catatanHTML: "Stok <i>menipis</i>, prioritaskan reorder" },
                { kode: "MATA4101", judul: "Matematika Dasar", kategori: "MK Wajib", upbjj: "Padang", lokasiRak: "R4-A1", harga: 50000, qty: 0, safety: 10, catatanHTML: "Stok habis, sedang proses cetak" }
            ],
            
            // Filters & Sort
            filterUpbjj: '',
            filterKategori: '',
            filterLowStock: false,
            searchQuery: '',
            sortBy: 'judul', 
            sortOrder: 'asc',
            
            // Form Data (Add/Edit)
            isModalOpen: false,
            isEditMode: false,
            editingIndex: -1,
            newStok: {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ''
            }
        };
    },
    
    computed: {
        filteredStok() {
            let result = [...this.stok];
            
            if (this.searchQuery) {
                const q = this.searchQuery.toLowerCase();
                result = result.filter(item => 
                    item.judul.toLowerCase().includes(q) || 
                    item.kode.toLowerCase().includes(q)
                );
            }
            
            if (this.filterUpbjj) {
                result = result.filter(item => item.upbjj === this.filterUpbjj);
            }
            
            if (this.filterKategori) {
                result = result.filter(item => item.kategori === this.filterKategori);
            }
            
            if (this.filterLowStock) {
                result = result.filter(item => item.qty < item.safety || item.qty === 0);
            }
            
            result.sort((a, b) => {
                let valA = a[this.sortBy];
                let valB = b[this.sortBy];
                
                if (typeof valA === 'string') valA = valA.toLowerCase();
                if (typeof valB === 'string') valB = valB.toLowerCase();
                
                if (valA < valB) return this.sortOrder === 'asc' ? -1 : 1;
                if (valA > valB) return this.sortOrder === 'asc' ? 1 : -1;
                return 0;
            });
            
            return result;
        },
        
        availableKategori() {
            if (!this.filterUpbjj) return [];
            return this.kategoriList;
        }
    },
    
    watch: {
        filterUpbjj(newVal) {
            this.filterKategori = '';
        },
        
        stok: {
            handler(newStokList) {
                const outOfStock = newStokList.filter(item => item.qty === 0).length;
                console.log(`Inventory updated. Total items out of stock: ${outOfStock}`);
            },
            deep: true
        }
    },
    
    methods: {
        getStatus(item) {
            if (item.qty === 0) return { label: 'Kosong', class: 'status-danger' };
            if (item.qty < item.safety) return { label: 'Menipis', class: 'status-warning' };
            return { label: 'Aman', class: 'status-success' };
        },
        
        resetFilters() {
            this.filterUpbjj = '';
            this.filterKategori = '';
            this.filterLowStock = false;
            this.searchQuery = '';
            this.sortBy = 'judul';
            this.sortOrder = 'asc';
        },
        
        openAddModal() {
            this.isEditMode = false;
            this.newStok = { kode: '', judul: '', kategori: '', upbjj: '', lokasiRak: '', harga: 0, qty: 0, safety: 0, catatanHTML: '' };
            this.isModalOpen = true;
        },
        
        openEditModal(item) {
            this.isEditMode = true;
            this.editingIndex = this.stok.findIndex(s => s.kode === item.kode);
            this.newStok = { ...item };
            this.isModalOpen = true;
        },
        
        closeModal() {
            this.isModalOpen = false;
        },
        
        saveStok() {
            if (!this.newStok.kode || !this.newStok.judul || !this.newStok.upbjj) {
                Swal.fire('Error', 'Harap isi field wajib (Kode, Judul, UPBJJ)', 'error');
                return;
            }
            
            if (this.isEditMode) {
                this.stok[this.editingIndex] = { ...this.newStok };
                Swal.fire('Berhasil', 'Data stok telah diperbarui', 'success');
            } else {
                this.stok.push({ ...this.newStok });
                Swal.fire('Berhasil', 'Bahan ajar baru telah ditambahkan', 'success');
            }
            
            this.closeModal();
        },
        
        deleteStok(kode) {
            Swal.fire({
                title: 'Hapus Data?',
                text: "Data akan dihapus permanen!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#e11d48',
                confirmButtonText: 'Ya, Hapus'
            }).then((result) => {
                if (result.isConfirmed) {
                    this.stok = this.stok.filter(s => s.kode !== kode);
                    Swal.fire('Terhapus!', 'Data telah dihapus.', 'success');
                }
            });
        },
        
        formatCurrency(val) {
            return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);
        }
    }
}).mount('#app');
