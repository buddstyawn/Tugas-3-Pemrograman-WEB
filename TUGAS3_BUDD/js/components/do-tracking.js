// js/components/do-tracking.js

Vue.component('do-tracking', {
    template: '#tpl-tracking', // Matching template ID from image
    props: {
        data: {
            type: Array,
            required: true
        }
    },
    data() {
        return {
            searchQueryInput: '',
            activeSearchQuery: '',
            isNewOrderModalOpen: false,
            isDetailModalOpen: false,
            selectedDO: null,
            currentLocalTimeText: '',
            timeTimer: null,
            newProgress: {
                status: 'Diproses',
                keterangan: ''
            },
            errors: {
                progressKeterangan: ''
            }
        };
    },
    computed: {
        // Retrieve lookup lists from root state dynamically
        paketList() {
            return this.$root.state.paket || [];
        },
        pengirimanList() {
            return this.$root.state.pengirimanList || [];
        },
        filteredTracking() {
            if (!this.activeSearchQuery) {
                return this.data;
            }
            
            const q = this.activeSearchQuery.toLowerCase();
            return this.data.filter(item => 
                item.nomorDO.toLowerCase().includes(q) || 
                item.nim.toLowerCase().includes(q)
            );
        }
    },
    methods: {
        submitSearch() {
            this.activeSearchQuery = this.searchQueryInput.trim();
        },
        clearSearch() {
            this.searchQueryInput = '';
            this.activeSearchQuery = '';
        },
        openDetailModal(doItem) {
            this.selectedDO = doItem;
            this.newProgress.status = doItem.status || 'Diproses';
            this.newProgress.keterangan = '';
            this.errors.progressKeterangan = '';
            
            this.isDetailModalOpen = true;
            this.updateTime();
            
            this.timeTimer = setInterval(this.updateTime, 1000);
            
            this.$nextTick(() => {
                if (this.$refs.progressInput) {
                    this.$refs.progressInput.focus();
                }
            });
        },
        closeDetailModal() {
            if (this.timeTimer) {
                clearInterval(this.timeTimer);
                this.timeTimer = null;
            }
            this.isDetailModalOpen = false;
        },
        updateTime() {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            this.currentLocalTimeText = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        },
        saveNewOrder(newOrder) {
            // Trigger root instance's handleNewDO to save and navigate
            this.$root.handleNewDO(newOrder);
            this.isNewOrderModalOpen = false;
        },
        addStatusProgress() {
            if (!this.newProgress.keterangan) {
                this.errors.progressKeterangan = 'Keterangan perjalanan wajib diisi';
                return;
            }
            
            this.errors.progressKeterangan = '';
            
            const newJourneyUpdate = {
                waktu: this.currentLocalTimeText,
                keterangan: this.newProgress.keterangan
            };
            
            // Build updated object
            const updatedDO = { ...this.selectedDO };
            updatedDO.perjalanan = [...updatedDO.perjalanan, newJourneyUpdate];
            updatedDO.status = this.newProgress.status;
            
            // Update root array state
            this.$root.updateDO(updatedDO);
            
            // Sync current active references
            this.selectedDO.perjalanan.push(newJourneyUpdate);
            this.selectedDO.status = this.newProgress.status;
            
            Swal.fire({
                icon: 'success',
                title: 'Update Berhasil!',
                text: 'Status progress pengiriman DO telah diperbarui.',
                confirmButtonColor: '#e11d48',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 3000
            });
            
            this.newProgress.keterangan = '';
        }
    },
    beforeDestroy() {
        if (this.timeTimer) {
            clearInterval(this.timeTimer);
        }
    }
});
