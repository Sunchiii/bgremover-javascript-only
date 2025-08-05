# Background Remover

A React component for removing backgrounds from images using canvas-based processing. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

- 🎨 **Background Removal**: Automatically detects and removes backgrounds from images
- 📁 **Drag & Drop**: Easy file upload with drag and drop support
- 🎛️ **Adjustable Controls**: Fine-tune tolerance and smoothing parameters
- 📊 **Progress Tracking**: Real-time progress indicator during processing
- 💾 **Download Results**: Save processed images with transparent backgrounds
- 🔄 **Reset Functionality**: Reset to original image at any time
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🎨 **Modern UI**: Beautiful gradient design with smooth animations

## Installation

```bash
npm install
npm run dev
```

## Usage

### Basic Usage

```tsx
import BackgroundRemover from './components/BackgroundRemover';

export default function MyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 to-pink-400 p-5">
      <BackgroundRemover />
    </div>
  );
}
```

### With Custom Styling

```tsx
import BackgroundRemover from './components/BackgroundRemover';

export default function MyPage() {
  return (
    <div className="min-h-screen bg-blue-500 p-5">
      <BackgroundRemover className="max-w-4xl mx-auto" />
    </div>
  );
}
```

## Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `className` | `string` | `''` | Additional CSS classes for styling |

## How It Works

1. **Image Upload**: Users can upload images via file input or drag & drop
2. **Background Sampling**: The algorithm samples background colors from image corners
3. **Color Distance Calculation**: Compares each pixel to background samples using Euclidean distance
4. **Alpha Mask Creation**: Creates a binary mask based on tolerance threshold
5. **Smoothing**: Applies optional smoothing to reduce noise and improve edges
6. **Result Generation**: Applies the mask to create transparent background

## Controls

- **Tolerance (0-100)**: Controls how strict the background detection is
  - Lower values = more precise background removal
  - Higher values = more aggressive background removal
- **Smoothing (0-10)**: Controls edge smoothing iterations
  - Higher values = smoother edges but may lose detail

## Browser Support

- Modern browsers with Canvas API support
- Chrome, Firefox, Safari, Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Type checking
npx tsc --noEmit
```

## Project Structure

```
src/
├── app/
│   ├── components/
│   │   └── BackgroundRemover.tsx    # Main component
│   ├── demo/
│   │   └── page.tsx                 # Demo page
│   ├── layout.tsx                   # Root layout
│   ├── page.tsx                     # Home page
│   └── globals.css                  # Global styles
```

## Technologies Used

- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **Canvas API**: Image processing and manipulation
- **React Hooks**: State management and side effects

## License

MIT License - feel free to use this component in your projects!
