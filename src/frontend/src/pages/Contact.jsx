import { COPY } from '../copy.js'

// The closing-slide page (public/contact.html, the same file the QR points to), inside the console.
// One source: edit public/contact.html, and the console, the build and the desktop app follow.
export default function Contact() {
  return (
    <iframe
      src="/contact.html"
      title={COPY.contact.title}
      className="block w-full rounded-[14px] border border-line bg-bg"
      style={{ height: 'calc(100vh - 140px)', minHeight: 560 }}
    />
  )
}
