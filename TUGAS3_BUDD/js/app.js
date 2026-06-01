// js/app.js

/**
 * Dynamically loads external templates and injects them into the document body
 * as `<template id="...">` tags. This satisfies both the external file layout
 * requirements and the HTML specifications shown in the expected index.html image.
 */
async function bootstrapTemplates() {
    const templates = [
        { id: 'tpl-badge', url: 'templates/status-badge.html' },
        { id: 'tpl-modal', url: 'templates/app-modal.html' },
        { id: 'tpl-order', url: 'templates/order-form.html' },
        { id: 'tpl-stock', url: 'templates/stock-table.html' },
        { id: 'tpl-tracking', url: 'templates/do-tracking.html' }
    ];

    for (const t of templates) {
        try {
            const response = await fetch(t.url);
            if (!response.ok) {
                throw new Error(`Gagal memuat template: ${t.url}`);
            }
            const text = await response.text();
            
            // Create template element matching standard HTML template tag syntax
            const template = document.createElement('template');
            template.id = t.id;
            template.innerHTML = text;
            
            document.body.appendChild(template);
        } catch (error) {
            console.error('Error loading template:', error);
        }
    }
}

// Initialize Vue Filters globally
Vue.filter('formatRupiah', function (value) {
    if (value === undefined || value === null) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
});

Vue.filter('formatBuah', function (value) {
    if (value === undefined || value === null) return '0 buah';
    return `${value} buah`;
});

// Run bootstrap templates, then initialize root Vue App
bootstrapTemplates().then(() => {
    new Vue({
        el: '#app',
        data() {
            return {
                tab: 'stok', // Active Tab Routing: 'stok' | 'tracking' | 'order'
                state: {
                    upbjjList: [],
                    kategoriList: [],
                    pengirimanList: [],
                    paket: [],
                    stok: [],
                    tracking: []
                },
                isLoading: true
            };
        },
        watch: {
            // Root Watcher: Auto-save state to LocalStorage when state changes
            state: {
                handler(newData) {
                    if (!this.isLoading) {
                        // Standardize format before saving (e.g. keeping tracking in localStorage)
                        // Maps 'tracking' in state to 'trackingList' in storage API
                        const payload = {
                            upbjjList: newData.upbjjList,
                            kategoriList: newData.kategoriList,
                            pengirimanList: newData.pengirimanList,
                            paket: newData.paket,
                            stok: newData.stok,
                            trackingList: newData.tracking
                        };
                        window.SITTA_API.saveData(payload);
                    }
                },
                deep: true
            }
        },
        methods: {
            // Callback when new DO is created inside <order-form>
            handleNewDO(newDO) {
                this.state.tracking.push(newDO);
                this.tab = 'tracking'; // Route back to tracking tab list
            },

            // Stock CRUD operations (called by event triggers or child components)
            addStock(newItem) {
                this.state.stok.push(newItem);
            },
            updateStock(updatedItem) {
                const idx = this.state.stok.findIndex(item => item.kode === updatedItem.kode);
                if (idx !== -1) {
                    Vue.set(this.state.stok, idx, updatedItem);
                }
            },
            deleteStock(kode) {
                this.state.stok = this.state.stok.filter(item => item.kode !== kode);
            },

            // Delivery Order Operations (called by event triggers or child components)
            updateDO(updatedDO) {
                const idx = this.state.tracking.findIndex(item => item.nomorDO === updatedDO.nomorDO);
                if (idx !== -1) {
                    Vue.set(this.state.tracking, idx, updatedDO);
                }
            }
        },
        async created() {
            try {
                const data = await window.SITTA_API.loadData();
                this.state.upbjjList = data.upbjjList || [];
                this.state.kategoriList = data.kategoriList || [];
                this.state.pengirimanList = data.pengirimanList || [];
                this.state.paket = data.paket || [];
                this.state.stok = data.stok || [];
                this.state.tracking = data.trackingList || [];
            } catch (err) {
                console.error('Error initializing application data:', err);
            } finally {
                this.isLoading = false;
            }
        }
    });
});
