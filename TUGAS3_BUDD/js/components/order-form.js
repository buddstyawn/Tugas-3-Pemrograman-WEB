// js/components/order-form.js

Vue.component('order-form', {
    template: '#tpl-order', // Matching the template ID from image
    props: {
        paket: {
            type: Array,
            required: true
        },
        ekspedisi: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            form: {
                nim: '',
                nama: '',
                ekspedisi: '',
                paketKode: '',
                tanggalKirim: ''
            },
            errors: {
                nim: '',
                nama: '',
                ekspedisi: '',
                paketKode: '',
                tanggalKirim: ''
            }
        };
    },
    computed: {
        selectedPackageDetails() {
            if (!this.form.paketKode) return null;
            return this.paket.find(p => p.kode === this.form.paketKode);
        },
        nextDONumber() {
            const year = new Date().getFullYear();
            const prefix = `DO${year}`;
            
            // Access tracking list directly from root state
            const trackingList = this.$root.state.tracking || [];
            
            // Filter DO matching current year
            const yearDOs = trackingList
                .filter(item => item.nomorDO.startsWith(prefix))
                .map(item => {
                    const parts = item.nomorDO.split('-');
                    return parts.length > 1 ? parseInt(parts[1], 10) : 0;
                });
            
            const maxSeq = yearDOs.length > 0 ? Math.max(...yearDOs) : 0;
            const nextSeq = maxSeq + 1;
            
            return `${prefix}-${String(nextSeq).padStart(3, '0')}`;
        }
    },
    watch: {
        'form.nim'(val) { if (val) this.errors.nim = ''; },
        'form.nama'(val) { if (val) this.errors.nama = ''; },
        'form.ekspedisi'(val) { if (val) this.errors.ekspedisi = ''; },
        'form.paketKode'(val) { if (val) this.errors.paketKode = ''; },
        'form.tanggalKirim'(val) { if (val) this.errors.tanggalKirim = ''; }
    },
    methods: {
        resetForm() {
            this.form = {
                nim: '',
                nama: '',
                ekspedisi: '',
                paketKode: '',
                tanggalKirim: new Date().toISOString().split('T')[0] // default to local today
            };
            this.errors = {
                nim: '',
                nama: '',
                ekspedisi: '',
                paketKode: '',
                tanggalKirim: ''
            };
        },
        validate() {
            let valid = true;
            
            if (!this.form.nim) {
                this.errors.nim = 'NIM wajib diisi';
                valid = false;
            } else if (!/^\d+$/.test(this.form.nim)) {
                this.errors.nim = 'NIM harus berupa angka saja';
                valid = false;
            } else if (this.form.nim.length < 9) {
                this.errors.nim = 'NIM minimal 9 digit';
                valid = false;
            }
            
            if (!this.form.nama) {
                this.errors.nama = 'Nama wajib diisi';
                valid = false;
            } else if (this.form.nama.length < 3) {
                this.errors.nama = 'Nama minimal 3 karakter';
                valid = false;
            }
            
            if (!this.form.ekspedisi) {
                this.errors.ekspedisi = 'Pilih salah satu ekspedisi';
                valid = false;
            }
            
            if (!this.form.paketKode) {
                this.errors.paketKode = 'Pilih paket bahan ajar';
                valid = false;
            }
            
            if (!this.form.tanggalKirim) {
                this.errors.tanggalKirim = 'Pilih tanggal pengiriman';
                valid = false;
            }
            
            return valid;
        },
        submitForm() {
            if (!this.validate()) {
                Swal.fire({
                    icon: 'error',
                    title: 'Formulir Tidak Valid',
                    text: 'Silakan periksa kembali isian Anda.',
                    confirmButtonColor: '#e11d48'
                });
                return;
            }
            
            // Format the date to Indonesian date format: e.g. "29 Mei 2026"
            const months = [
                "Januari", "Februari", "Maret", "April", "Mei", "Juni",
                "Juli", "Agustus", "September", "Oktober", "November", "Desember"
            ];
            const dateParts = this.form.tanggalKirim.split('-');
            const yearStr = dateParts[0];
            const monthIndex = parseInt(dateParts[1], 10) - 1;
            const dayStr = parseInt(dateParts[2], 10).toString();
            
            const formattedDate = `${dayStr} ${months[monthIndex]} ${yearStr}`;
            
            // Create final order object
            const newOrder = {
                nomorDO: this.nextDONumber,
                nim: this.form.nim,
                nama: this.form.nama,
                status: "Diproses",
                ekspedisi: this.form.ekspedisi,
                tanggalKirim: formattedDate,
                paket: this.form.paketKode,
                total: this.selectedPackageDetails.harga,
                perjalanan: [
                    {
                        waktu: this.getCurrentLocalTime(),
                        keterangan: `DO baru berhasil dibuat oleh sistem. Status: Diproses.`
                    }
                ]
            };
            
            // Emit 'created' event matching signature from image
            this.$emit('created', newOrder);
            
            // Show success alert
            Swal.fire({
                icon: 'success',
                title: 'Berhasil!',
                text: `Delivery Order ${newOrder.nomorDO} sukses ditambahkan.`,
                confirmButtonColor: '#e11d48'
            });
            
            // Reset
            this.resetForm();
        },
        cancel() {
            this.resetForm();
            // Switched to order tab, so cancel goes to stok tab as fallback
            this.$root.tab = 'stok';
        },
        getCurrentLocalTime() {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        }
    },
    mounted() {
        this.resetForm();
        if (this.$refs.nimInput) {
            this.$refs.nimInput.focus();
        }
    }
});
