const { createApp } = Vue;

createApp({
    data() {
        return {
            // Master Data
            upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
            pengirimanList: [
                { kode: "JNE-REG", nama: "JNE Regular (3-5 hari)" },
                { kode: "JNE-EXP", nama: "JNE Express (1-2 hari)" }
            ],
            paket: [
                { kode: "PAKET-UT-001", nama: "PAKET IPS Dasar", isi: ["EKMA4116","EKMA4115"], harga: 120000 },
                { kode: "PAKET-UT-002", nama: "PAKET IPA Dasar", isi: ["BIOL4201","FISIP4001"], harga: 140000 }
            ],
            
            // App State
            trackingList: [
                {
                    nomorDO: "DO2025-001",
                    nim: "123456789",
                    nama: "Rina Wulandari",
                    status: "Diterima",
                    ekspedisi: "JNE-REG",
                    tanggalKirim: "2025-08-25",
                    paket: "PAKET-UT-001",
                    total: 120000
                }
            ],
            
            // Form Data
            isModalOpen: false,
            newDO: {
                nomorDO: '',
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
            if (!this.newDO.paketKode) return null;
            return this.paket.find(p => p.kode === this.newDO.paketKode);
        },
        
        nextDONumber() {
            const year = new Date().getFullYear();
            const lastDO = this.trackingList
                .filter(doItem => doItem.nomorDO.startsWith(`DO${year}`))
                .pop();
            
            let seq = 1;
            if (lastDO) {
                const lastSeq = parseInt(lastDO.nomorDO.split('-')[1]);
                seq = lastSeq + 1;
            }
            
            return `DO${year}-${String(seq).padStart(3, '0')}`;
        }
    },
    
    watch: {
        isModalOpen(newVal) {
            if (newVal) {
                const today = new Date().toISOString().split('T')[0];
                this.newDO.tanggalKirim = today;
                this.newDO.nomorDO = this.nextDONumber;
            }
        },
        
        "newDO.paketKode"(newVal) {
            if (newVal) {
                console.log(`Package selected: ${newVal}`);
            }
        }
    },
    
    methods: {
        openModal() {
            this.newDO = {
                nomorDO: this.nextDONumber,
                nim: '',
                nama: '',
                ekspedisi: '',
                paketKode: '',
                tanggalKirim: ''
            };
            this.isModalOpen = true;
        },
        
        closeModal() {
            this.isModalOpen = false;
        },
        
        addDO() {
            if (!this.newDO.nim || !this.newDO.nama || !this.newDO.ekspedisi || !this.newDO.paketKode) {
                Swal.fire('Error', 'Harap isi semua field yang diperlukan', 'error');
                return;
            }
            
            const selectedPaket = this.paket.find(p => p.kode === this.newDO.paketKode);
            
            const freshDO = {
                nomorDO: this.newDO.nomorDO,
                nim: this.newDO.nim,
                nama: this.newDO.nama,
                status: "Diproses",
                ekspedisi: this.newDO.ekspedisi,
                tanggalKirim: this.newDO.tanggalKirim,
                paket: this.newDO.paketKode,
                total: selectedPaket.harga
            };
            
            this.trackingList.push(freshDO);
            Swal.fire('Berhasil', `Delivery Order ${freshDO.nomorDO} telah ditambahkan`, 'success');
            this.closeModal();
        },
        
        formatCurrency(val) {
            return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(val);
        }
    }
}).mount('#app');
