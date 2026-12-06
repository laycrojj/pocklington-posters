import { createApp } from 'vue';

// Fonts are bundled with the app (no Google Fonts request) so exports can embed them.
import '@fontsource/big-shoulders-display/300';
import '@fontsource/big-shoulders-display/800';
import '@fontsource/big-shoulders-display/900';
import '@fontsource/oswald/500';
import '@fontsource/oswald/600';
import '@fontsource/oswald/700';
import '@fontsource/inter/400';
import '@fontsource/inter/500';
import '@fontsource/inter/600';

import './styles.css';
import App from './App.vue';

createApp(App).mount('#app');
