// js/components/app-modal.js

Vue.component('app-modal', {
    template: '#tpl-modal', // Matching the shorter template ID
    props: {
        value: {
            type: Boolean,
            default: false
        },
        customStyle: {
            type: String,
            default: 'padding: 2.5rem;'
        }
    },
    watch: {
        value(newVal) {
            if (newVal) {
                document.addEventListener('keydown', this.handleEsc);
            } else {
                document.removeEventListener('keydown', this.handleEsc);
            }
        }
    },
    methods: {
        close() {
            this.$emit('input', false);
            this.$emit('close');
        },
        handleEsc(e) {
            if (e.key === 'Escape' || e.key === 'Esc') {
                this.close();
            }
        }
    },
    beforeDestroy() {
        document.removeEventListener('keydown', this.handleEsc);
    }
});
