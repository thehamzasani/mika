// src/app/(shop)/contact/page.tsx
import type { Metadata } from 'next'
import { Mail, MapPin, MessageCircle } from 'lucide-react'
import { InfoPage } from '@/components/shared/InfoPage'
import { brand } from '@/config/brand'

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with Mika for sizing help, order questions or gifting advice.',
}

export default function ContactPage() {
  const email = brand.contact.email
  const whatsapp = String(brand.contact.whatsapp ?? '')
  const address = brand.contact.address

  return (
    <InfoPage
      eyebrow="Contact Us"
      title="We’re Here to Help"
      intro="Questions about sizing, an order or finding the perfect frock for a celebration? Reach out and we’ll get back to you."
      sections={[
        {
          heading: 'Sizing & order help',
          body: [
            'Tell us your child’s age and approximate measurements and we’ll help you choose the right size. For order questions, include your order number so we can look it up right away.',
          ],
        },
      ]}
    >
      <section className="rounded-2xl border border-outline-variant bg-white p-5 shadow-soft sm:p-7">
        <h2 className="font-heading text-title-md font-semibold text-plum">
          Contact details
        </h2>
        <ul className="mt-4 flex flex-col gap-3 text-body-md text-plum/85">
          {email && (
            <li className="flex items-start gap-3">
              <Mail
                className="mt-0.5 size-5 shrink-0 text-rose-deep"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-plum">Email</p>
                <a
                  href={`mailto:${email}`}
                  className="break-all text-rose-deep underline-offset-2 hover:underline"
                >
                  {email}
                </a>
              </div>
            </li>
          )}
          {whatsapp.length > 0 && (
            <li className="flex items-start gap-3">
              <MessageCircle
                className="mt-0.5 size-5 shrink-0 text-rose-deep"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-plum">WhatsApp</p>
                <a
                  href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-deep underline-offset-2 hover:underline"
                >
                  {whatsapp}
                </a>
              </div>
            </li>
          )}
          {address && (
            <li className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 size-5 shrink-0 text-rose-deep"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold text-plum">Location</p>
                <p>{address}</p>
              </div>
            </li>
          )}
        </ul>
        <p className="mt-4 text-body-sm text-muted-foreground">
          We usually reply by email. For urgent order updates, mention your
          order number in the subject line.
        </p>
      </section>
    </InfoPage>
  )
}
