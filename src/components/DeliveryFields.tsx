/** Address and contact inputs for a home delivery, shared by the cart and the harvest share. */
export function AddressField({ value, change }: { value: string; change: (value: string) => void }) {
  return <label className="field">Delivery address<textarea rows={3} value={value} minLength={8} maxLength={300} required dir="auto" autoComplete="street-address"
    placeholder="Villa or building, street, area and city" onChange={event => change(event.target.value)} /></label>
}

export function ContactField({ value, change, required }: { value: string; change: (value: string) => void; required: boolean }) {
  return <label className="field">Phone or email{required ? '' : ' (optional)'}<input value={value} minLength={5} maxLength={120} required={required} autoComplete="tel"
    onChange={event => change(event.target.value)} /></label>
}

export const demoDeliveryHint = 'This is a demo, so use a made-up address and number.'
