import { createApp } from 'vue';

// Fonts are bundled with the app (no Google Fonts request) so exports can embed them.
import '@fontsource/big-shoulders-display/300.css';
import '@fontsource/big-shoulders-display/800.css';
import '@fontsource/big-shoulders-display/900.css';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/600.css';
import '@fontsource/oswald/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';

import './styles.css';
import App from './App.vue';

createApp(App).mount('#app');
