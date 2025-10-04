# Simple Markdown Viewer

A lightweight, browser-based markdown viewer and editor with real-time preview, LaTeX math support, and comprehensive export capabilities.

## Features

### Core Functionality
- **Real-time markdown rendering** with live preview
- **Syntax highlighting** for code blocks with language detection
- **LaTeX math support** for both inline ($...$) and block ($$...$$) equations
- **Autosaving** content in the browser (localStorage)
- **Responsive design** that works on desktop and mobile

### File Operations
- **Load Markdown files** from your computer via file picker
- **Drag and drop** markdown files directly onto the editor area
- **Sample markdown demo** with comprehensive examples
- **Clear editor** to start fresh

### Export Capabilities
- **Copy HTML** to clipboard for easy pasting
- **Save as HTML** file with standalone export (includes all dependencies)
- **Print to PDF** functionality for document generation
- **Smart filename generation** based on document title

### Advanced Features
- **Math rendering** with KaTeX for LaTeX equations
- **Code syntax highlighting** with Highlight.js
- **GitHub Flavored Markdown** (GFM) support
- **Task lists** with checkboxes
- **Table support** with proper formatting
- **Image support** with responsive sizing

## How to Use

1. **Clone or download** this repository
2. **Open `index.html`** in your web browser
3. **Start typing markdown** in the left panel
4. **See the rendered output** in the right panel in real-time
5. **Use the buttons** for various operations:
   - **"Load Sample"** - Load a comprehensive demo
   - **"Load MD File"** - Open a markdown file from your computer
   - **"Clear"** - Clear the editor
   - **"Copy HTML"** - Copy generated HTML to clipboard
   - **"Save as HTML"** - Download as standalone HTML file
   - **"Print to PDF"** - Print the document to PDF
6. **Drag and drop** markdown files directly onto the editor area

## Technologies Used

- **HTML, CSS, JavaScript** - Core web technologies
- **[Marked.js](https://marked.js.org/)** - Markdown parsing with GFM support
- **[Highlight.js](https://highlightjs.org/)** - Code syntax highlighting
- **[KaTeX](https://katex.org/)** - LaTeX math rendering
- **LocalStorage** - Browser-based content persistence

## Supported Markdown Features

### Basic Formatting
- **Headers** (H1-H6)
- **Emphasis** (bold, italic, strikethrough)
- **Lists** (ordered and unordered with nesting)
- **Links and images** with responsive sizing
- **Blockquotes** with proper styling
- **Horizontal rules** for section breaks

### Code Support
- **Inline code** with syntax highlighting
- **Fenced code blocks** with language detection
- **Syntax highlighting** for 180+ programming languages
- **Auto-detection** of programming languages

### Advanced Features
- **Tables** with borders and alternating row colors
- **Task lists** with interactive checkboxes
- **LaTeX math equations**:
  - Inline math: `$equation$`
  - Block math: `$$equation$$`
- **GitHub Flavored Markdown** extensions

### Export Features
- **Standalone HTML** with embedded dependencies
- **CDN-based HTML** for smaller file sizes
- **Math rendering** in exported files
- **Syntax highlighting** preserved in exports
- **Responsive design** in exported documents

## Math Support

The viewer supports LaTeX math notation:

- **Inline math**: `$E = mc^2$` → $E = mc^2$
- **Block math**: 
  ```
  $$
  \int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
  $$
  ```

## Browser Compatibility

- **Modern browsers** (Chrome, Firefox, Safari, Edge)
- **Mobile responsive** design
- **LocalStorage** support for content persistence
- **File API** support for drag and drop

## License

MIT 