const WHATSAPP_NUMBER = '918930614500';

export const BUSINESS_WHATSAPP_DISPLAY = '+91 89306 14500';

export function whatsappUrl(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

export function productEnquiryMessage(productName: string, sku: string | null): string {
  return [
    'Hello! I am interested in this product:',
    '',
    `Product: ${productName}`,
    `Product Code: ${sku || 'N/A'}`,
    '',
    'Please share more details about its availability and pricing. Thank you!',
  ].join('\n');
}
