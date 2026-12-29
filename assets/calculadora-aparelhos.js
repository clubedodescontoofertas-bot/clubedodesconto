/* Aparelhos sugeridos pela calculadora, por potência (BTUs).
   nome: como aparece no cartão | foto: arquivo em assets/img/ar/ | link: endereço da oferta
   gasto: R$ por mês, só o número; mostra a etiqueta verde e põe em ordem do menor para o maior. Sem gasto, sem etiqueta.
   Aparelho sem link não aparece. Potência sem aparelhos mostra só o convite para o grupo. */
window.APARELHOS = {
  9000: [
    { nome: 'LG Dual Inverter', gasto: 40, foto: 'lg-dual-inverter.webp', link: 'https://link.amazon/B07tfcn4M' },
    { nome: 'Hisense Hi-Efficiency', gasto: 27, foto: 'hisense-hi-efficiency.webp', link: 'https://link.amazon/B0fAuWTXv' },
    { nome: 'Elgin Eco Inverter III', gasto: 35, foto: 'elgin-eco-inverter.webp', link: 'https://link.amazon/B07eL2n7N' },
  ],
  12000: [
    { nome: 'Hisense Hi-Efficiency', gasto: 32, foto: 'hisense-hi-efficiency.webp', link: 'https://link.amazon/B09EmjMAN' },
    { nome: 'Elgin Eco Inverter III', gasto: 40, foto: 'elgin-eco-inverter.webp', link: 'https://link.amazon/B0bW4wcLm' },
    { nome: 'Gree G-Side', gasto: 45, foto: 'gree-g-side.webp', link: '' }, /* falta o link: o enviado era o do Hisense de 12.000 */
  ],
  18000: [
    { nome: 'Elgin Eco Inverter III', foto: 'elgin-eco-inverter.webp', link: 'https://link.amazon/B0hT1gjDn' },
    { nome: 'TCL BreezeIN', foto: 'tcl-breezein.webp', link: 'https://link.amazon/B05W1ZY7F' },
    { nome: 'Hisense Hi-Efficiency', foto: 'hisense-hi-efficiency.webp', link: 'https://link.amazon/B01CdcpEV' },
  ],
};
