import * as React from 'react'
import { Copy, Mail, MessageCircle, Send } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/lib/toast'

const SUBJECT = 'Web3Ladies Builder Venture'

function gmailUrl(email: string) {
  const params = new URLSearchParams({ view: 'cm', fs: '1', to: email, su: SUBJECT })
  return `https://mail.google.com/mail/?${params.toString()}`
}

function whatsappUrl(number: string) {
  return `https://wa.me/${number.replace(/[^\d]/g, '')}`
}

/**
 * Ways to contact someone. A plain mailto: link does nothing on computers
 * without a mail app set up, so this offers Gmail, the mail app, copying the
 * address, and WhatsApp when we have a number.
 */
export function ContactMenu({
  email,
  name,
  whatsapp,
  children,
}: {
  email: string
  name?: string
  whatsapp?: string | null
  /** The trigger, e.g. a button. Rendered with asChild. */
  children: React.ReactElement
}) {
  const { showToast } = useToast()

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      showToast(`Copied ${email}`)
    } catch {
      showToast(email)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
          {name ? `${name} · ` : ''}
          {email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href={gmailUrl(email)} target="_blank" rel="noreferrer">
            <Send className="size-4" /> Email in Gmail
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`mailto:${email}?subject=${encodeURIComponent(SUBJECT)}`}>
            <Mail className="size-4" /> Open mail app
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={copyEmail}>
          <Copy className="size-4" /> Copy email address
        </DropdownMenuItem>
        {whatsapp && (
          <DropdownMenuItem asChild>
            <a href={whatsappUrl(whatsapp)} target="_blank" rel="noreferrer">
              <MessageCircle className="size-4" /> WhatsApp
            </a>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
