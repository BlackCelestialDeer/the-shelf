import { render } from 'preact';
import '@fontsource-variable/instrument-sans/wght.css';
import './styles/tokens.css';
import './styles/base.css';
import { SearchTest } from './searchtest/SearchTest';

render(<SearchTest />, document.getElementById('app')!);
