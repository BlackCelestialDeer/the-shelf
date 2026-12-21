import { render } from 'preact';
import '@fontsource-variable/instrument-sans/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/app.css';
import { App } from './App';
import { initStore } from './data/store';

render(<App />, document.getElementById('app')!);
initStore();
