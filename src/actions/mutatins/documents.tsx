import type { CardSales, CartSales } from "@/types/interfaces";
import { formatCurrency } from "@/util/uitl1";

function agruparCartsPorProduto(carts: CartSales[]) {
  const resumo: Record<string, { name: string; price: number; quantity: number; total: number }> = {};

  carts.forEach((c) => {
    if (!resumo[c.name]) {
      resumo[c.name] = {
        name: c.name,
        price: c.price,
        quantity: 0,
        total: 0,
      };
    }
    resumo[c.name].quantity += c.quantity;
    resumo[c.name].total += c.price * c.quantity;
  });

  return Object.values(resumo);
}

function agruparCards(cards: CardSales[]) {
  const resumo: Record<string, { title: string; product: string; quantity: number; total: number }> = {};

  cards.forEach((c) => {
    const key = `${c.title}-${c.product}`;
    if (!resumo[key]) {
      resumo[key] = {
        title: c.title,
        product: c.product,
        quantity: 0,
        total: 0,
      };
    }
    resumo[key].quantity += c.quantity;
    resumo[key].total += c.price * c.quantity;
  });

  return Object.values(resumo);
}

export async function imprimirResumo({
  sala,
  totalVendas,
  totalCarts,
  carts,
  totalCards,
  cards,
  totaisPagamento,
}: {
  sala: any;
  totalVendas: number;
  totalCarts: number;
  carts: CartSales[];
  totalCards: number;
  cards: CardSales[];
  totaisPagamento: Record<string, number>;
}) {
  const resumoCarts = agruparCartsPorProduto(carts);
  const resumoCards = agruparCards(cards);

  const totalPagamentos = Object.values(totaisPagamento).reduce(
    (acc, val) => acc + val,
    0
  );

  // 🔹 Resumo consolidado (Carts + Cards)
  const totalResumoCarts = resumoCarts.reduce((acc, item) => acc + item.total, 0);
  const totalResumoCards = resumoCards.reduce((acc, item) => acc + item.total, 0);
  const totalResumoGeral = totalResumoCarts + totalResumoCards;

  const totalQtdCarts = resumoCarts.reduce((acc, item) => acc + item.quantity, 0);
  const totalQtdCards = resumoCards.reduce((acc, item) => acc + item.quantity, 0);
  const totalQtdGeral = totalQtdCarts + totalQtdCards;

  const html = `
  <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background: #f4f4f4; }
        .total { font-weight: bold; color: #1d4ed8; }
      </style>
    </head>
    <body>
      <h1>Relatório da Sala ${sala?.index ?? ""}</h1>

      <h2>Resumo Geral</h2>
      <table>
        <tr><th>Sala</th><td>${sala?.index}</td></tr>
        <tr><th>Valor Inicial</th><td>${formatCurrency(Number(sala?.openValue || 0))}</td></tr>
        <tr><th>Total de Vendas</th><td class="total">${formatCurrency(totalVendas)}</td></tr>
      </table>

      <h2>Vendas</h2>
      <table>
        <tr>
          <th>Descrição</th>
          <th>Qtd</th>
          <th>Valor</th>
        </tr>
        <tr>
          <td>Vendas</td>
          <td>${carts.length}</td>
          <td>${formatCurrency(totalCarts)}</td>
        </tr>
        <tr>
          <td>Cartões</td>
          <td>${cards.length}</td>
          <td>${formatCurrency(totalCards)}</td>
        </tr>
      </table>

      <h2>Pagamentos</h2>
      <table>
        <tr>
          <th>Método</th>
          <th>Valor</th>
          <th>%</th>
        </tr>
        ${Object.keys(totaisPagamento)
      .map((key) => {
        const valor = totaisPagamento[key];
        const percent = totalVendas > 0 ? ((valor / totalVendas) * 100).toFixed(2) : "0.00";
        return `
              <tr>
                <td>${key}</td>
                <td>${formatCurrency(valor)}</td>
                <td>${percent}%</td>
              </tr>
            `;
      })
      .join("")}
         <tr>
          <th colspan="2">Total Pagamentos</th>
          <th>${formatCurrency(totalPagamentos)}</th>
        </tr>
      </table>

      <h2>Resumo de Vendas (Produtos)</h2>
      <table>
        <tr>
          <th>Produto</th>
          <th>Quantidade</th>
          <th>Total</th>
        </tr>
        ${resumoCarts
      .map(
        (item) => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.total)}</td>
              </tr>
            `
      )
      .join("")}
        <tr>
          <th>Total</th>
          <th>${totalQtdCarts}</th>
          <th>${formatCurrency(totalResumoCarts)}</th>
        </tr>
      </table>

      <h2>Resumo de Vendas (Cartões)</h2>
      <table>
        <tr>
          <th>Título</th>
          <th>Produto</th>
          <th>Quantidade</th>
          <th>Total</th>
        </tr>
        ${resumoCards
      .map(
        (item) => `
              <tr>
                <td>${item.title}</td>
                <td>${item.product}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.total)}</td>
              </tr>
            `
      )
      .join("")}
        <tr>
          <th colspan="2">Total</th>
          <th>${totalQtdCards}</th>
          <th>${formatCurrency(totalResumoCards)}</th>
        </tr>
      </table>

      <h2>Resumo Consolidado (Carts + Cards)</h2>
      <table>
        <tr>
          <th>Descrição</th>
          <th>Quantidade Total</th>
          <th>Total</th>
        </tr>
        <tr>
          <td>Carts + Cards</td>
          <td>${totalQtdGeral}</td>
          <td class="total">${formatCurrency(totalResumoGeral)}</td>
        </tr>
      </table>

    </body>
  </html>`;

  await window.electronAPI.ping(html);
}
