// js/components/status-badge.js

Vue.component('status-badge', {
    template: '#tpl-badge', // Matching the shorter template ID
    props: {
        mode: {
            type: String,
            default: 'stock' // 'stock' or 'do'
        },
        qty: {
            type: Number,
            default: 0
        },
        safety: {
            type: Number,
            default: 0
        },
        statusText: {
            type: String,
            default: ''
        }
    },
    computed: {
        badgeClass() {
            if (this.mode === 'stock') {
                if (this.qty === 0) return 'status-danger';
                if (this.qty < this.safety) return 'status-warning';
                return 'status-success';
            } else {
                const status = this.statusText ? this.statusText.toLowerCase() : '';
                if (status === 'diterima') return 'status-success';
                if (status === 'dalam perjalanan') return 'status-warning';
                return 'status-info'; // for 'diproses' / other states
            }
        },
        badgeIcon() {
            if (this.mode === 'stock') {
                if (this.qty === 0) return '🚫';
                if (this.qty < this.safety) return '⚠️';
                return '✅';
            } else {
                const status = this.statusText ? this.statusText.toLowerCase() : '';
                if (status === 'diterima') return '✅';
                if (status === 'dalam perjalanan') return '🚚';
                return '📦';
            }
        },
        badgeLabel() {
            if (this.mode === 'stock') {
                if (this.qty === 0) return 'Kosong';
                if (this.qty < this.safety) return 'Menipis';
                return 'Aman';
            } else {
                return this.statusText || 'Diproses';
            }
        }
    }
});
