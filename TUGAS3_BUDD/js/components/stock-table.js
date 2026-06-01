// js/components/stock-table.js

Vue.component('ba-stock-table', {
    template: '#tpl-stock', // Matching template ID from image
    props: {
        items: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            filters: {
                searchQuery: '',
                filterUpbjj: '',
                filterKategori: '',
                filterLowStock: false,
                sortBy: 'judul',
                sortOrder: 'asc'
            },
            isModalOpen: false,
            isEditMode: false,
            form: {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ''
            },
            errors: {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: '',
                qty: '',
                safety: ''
            }
        };
    },
    computed: {
        // Fetch upbjjList and kategoriList from root state dynamically
        upbjjList() {
            return this.$root.state.upbjjList || [];
        },
        kategoriList() {
            return this.$root.state.kategoriList || [];
        },
        filteredStok() {
            let result = [...this.items];
            
            // Search Query Filter
            if (this.filters.searchQuery) {
                const q = this.filters.searchQuery.toLowerCase();
                result = result.filter(item => 
                    item.judul.toLowerCase().includes(q) || 
                    item.kode.toLowerCase().includes(q)
                );
            }
            
            // UPBJJ Filter
            if (this.filters.filterUpbjj) {
                result = result.filter(item => item.upbjj === this.filters.filterUpbjj);
                
                // Kategori Filter (Dependent Option)
                if (this.filters.filterKategori) {
                    result = result.filter(item => item.kategori === this.filters.filterKategori);
                }
            }
            
            // Low Stock Filter (Qty < Safety or Qty === 0)
            if (this.filters.filterLowStock) {
                result = result.filter(item => item.qty < item.safety || item.qty === 0);
            }
            
            // Sort
            const sortBy = this.filters.sortBy;
            const sortOrder = this.filters.sortOrder;
            
            result.sort((a, b) => {
                let valA = a[sortBy];
                let valB = b[sortBy];
                
                if (typeof valA === 'string') valA = valA.toLowerCase();
                if (typeof valB === 'string') valB = valB.toLowerCase();
                
                if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
                if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
                return 0;
            });
            
            return result;
        }
    },
    watch: {
        // Dependent filter: reset category filter if UPBJJ filter is cleared
        'filters.filterUpbjj'(newVal) {
            if (!newVal) {
                this.filters.filterKategori = '';
            }
        },
        
        // Reset form errors when inputs change
        'form.kode'(val) { if (val) this.errors.kode = ''; },
        'form.judul'(val) { if (val) this.errors.judul = ''; },
        'form.kategori'(val) { if (val) this.errors.kategori = ''; },
        'form.upbjj'(val) { if (val) this.errors.upbjj = ''; },
        'form.lokasiRak'(val) { if (val) this.errors.lokasiRak = ''; },
        'form.harga'(val) { if (val >= 0) this.errors.harga = ''; },
        'form.qty'(val) { if (val >= 0) this.errors.qty = ''; },
        'form.safety'(val) { if (val >= 0) this.errors.safety = ''; }
    },
    methods: {
        toggleSortOrder() {
            this.filters.sortOrder = this.filters.sortOrder === 'asc' ? 'desc' : 'asc';
        },
        resetFilters() {
            this.filters.searchQuery = '';
            this.filters.filterUpbjj = '';
            this.filters.filterKategori = '';
            this.filters.filterLowStock = false;
            this.filters.sortBy = 'judul';
            this.filters.sortOrder = 'asc';
        },
        resetForm() {
            this.form = {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ''
            };
            this.errors = {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: '',
                qty: '',
                safety: ''
            };
        },
        openAddModal() {
            this.isEditMode = false;
            this.resetForm();
            this.isModalOpen = true;
            this.$nextTick(() => {
                if (this.$refs.kodeInput) {
                    this.$refs.kodeInput.focus();
                }
            });
        },
        openEditModal(item) {
            this.isEditMode = true;
            this.resetForm();
            this.form = { ...item };
            this.isModalOpen = true;
        },
        closeModal() {
            this.isModalOpen = false;
        },
        validateStock() {
            let valid = true;
            
            if (!this.form.kode) {
                this.errors.kode = 'Kode mata kuliah wajib diisi';
                valid = false;
            } else if (!/^[A-Z]{4}\d{4}$/.test(this.form.kode)) {
                this.errors.kode = 'Format kode harus 4 huruf + 4 angka (misal EKMA4116)';
                valid = false;
            } else if (!this.isEditMode) {
                // Check duplicate kode
                const exists = this.items.some(s => s.kode.toUpperCase() === this.form.kode.toUpperCase());
                if (exists) {
                    this.errors.kode = 'Kode mata kuliah sudah terdaftar';
                    valid = false;
                }
            }
            
            if (!this.form.judul) {
                this.errors.judul = 'Nama mata kuliah wajib diisi';
                valid = false;
            }
            
            if (!this.form.kategori) {
                this.errors.kategori = 'Kategori wajib dipilih';
                valid = false;
            }
            
            if (!this.form.upbjj) {
                this.errors.upbjj = 'UT-Daerah wajib dipilih';
                valid = false;
            }
            
            if (!this.form.lokasiRak) {
                this.errors.lokasiRak = 'Lokasi rak wajib diisi';
                valid = false;
            }
            
            if (this.form.harga === undefined || this.form.harga === '' || this.form.harga < 0) {
                this.errors.harga = 'Harga tidak boleh negatif';
                valid = false;
            }
            
            if (this.form.qty === undefined || this.form.qty === '' || this.form.qty < 0) {
                this.errors.qty = 'Jumlah stok tidak boleh negatif';
                valid = false;
            }
            
            if (this.form.safety === undefined || this.form.safety === '' || this.form.safety < 0) {
                this.errors.safety = 'Safety stock tidak boleh negatif';
                valid = false;
            }
            
            return valid;
        },
        saveStock() {
            if (!this.validateStock()) {
                Swal.fire({
                    icon: 'error',
                    title: 'Formulir Tidak Valid',
                    text: 'Silakan lengkapi data dengan benar.',
                    confirmButtonColor: '#e11d48'
                });
                return;
            }
            
            this.form.kode = this.form.kode.toUpperCase();
            
            if (this.isEditMode) {
                // Call root method directly to update state
                this.$root.updateStock(this.form);
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    text: `Buku ${this.form.judul} berhasil diperbarui.`,
                    confirmButtonColor: '#e11d48'
                });
            } else {
                // Call root method directly to add to state
                this.$root.addStock(this.form);
                Swal.fire({
                    icon: 'success',
                    title: 'Berhasil!',
                    text: `Buku ${this.form.judul} berhasil ditambahkan ke inventori.`,
                    confirmButtonColor: '#e11d48'
                });
            }
            
            this.closeModal();
        },
        deleteItem(kode) {
            const item = this.items.find(s => s.kode === kode);
            Swal.fire({
                title: 'Apakah Anda Yakin?',
                text: `Buku "${item ? item.judul : kode}" akan dihapus secara permanen dari sistem.`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#e11d48',
                cancelButtonColor: '#475569',
                confirmButtonText: 'Ya, Hapus!',
                cancelButtonText: 'Batal'
            }).then((result) => {
                if (result.isConfirmed) {
                    // Call root method directly to delete from state
                    this.$root.deleteStock(kode);
                    Swal.fire({
                        icon: 'success',
                        title: 'Terhapus!',
                        text: 'Data bahan ajar berhasil dihapus.',
                        confirmButtonColor: '#e11d48'
                    });
                }
            });
        }
    }
});
