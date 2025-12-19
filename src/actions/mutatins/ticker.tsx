import { formatCurrency } from "@/util/uitl1";

interface Item {
  product: string;
  quantity: number;
  price: number;
}

interface Props {
  code: string;
  client: string;
  sala: string;
  vendedor: string;
  items: Item[];
}

const gerarReciboHTML = ({ code, client, sala, vendedor, items }: Props) => {

  return `
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body {
      font-family: monospace, Arial, sans-serif;
      font-size: 13px;
      margin: auto;
      padding: 8px;
    }

    h1 {
      text-align: center;
      font-size: 16px;
      margin: 5px 0;
    }

    p {
      margin: 2px 0;
    }

    .header {
      display: flex;
      flex-direction: row;
      align-items: center;
      margin-bottom: 10px;
    }

    .header img {
      width: 80px;
      height: 80px;
      margin-right: 10px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 8px;
    }

    th, td {
      padding: 4px;
      font-size: 15px;
      border-bottom: 1px dashed #000;
    }

    th {
      text-align: center;
      font-weight: bold;
    }

    td:first-child { text-align: center; }
    td:nth-child(2) { text-align: center; }
    td:nth-child(3) { text-align: right; }

    .squadres {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 10px;
    }

    #squadre {
      width: 30px;
      height: 30px;
      border-radius: 100%;
      border: 2px solid #000;
      margin: 3px;
      display: inline-block;
    }

    .total {
      margin-top: 10px;
      text-align: right;
      font-size: 14px;
      font-weight: bold;
      border-top: 1px dashed #000;
      padding-top: 6px;
    }

    .footer {
      margin-top: 15px;
      font-size: 11px;
      text-align: center;
    }

    .footer img {
      display: block;
      margin: 6px auto;
    }
  </style>
</head>

<body>
  <h1>Mata Sede</h1>

  <div class="header">
    <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${code}" />
    <div>
      <p><strong>Código:</strong> ${code}</p>
      <p><strong>Cliente:</strong> ${client}</p>
      <p><strong>Sala:</strong> ${sala}</p>
      <p><strong>Vendedor:</strong> ${vendedor}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Produto</th>
        <th>Qtd</th>
        <th>Preço</th>
      </tr>
    </thead>
    <tbody>
      ${items
      .map(
        (item) => `
        <tr>
          <td>${item.product}</td>
          <td>${item.quantity}</td>
          <td>${formatCurrency(item.price)}</td>
        </tr>
        <tr>
          <td colspan="3">
            <div class="squadres">
              ${Array.from({ length: item.quantity })
            .map(() => `<div id="squadre"></div>`)
            .join("")}
            </div>
          </td>
        </tr>
        `
      )
      .join("")}
    </tbody>
  </table>


  <div class="footer">
    <img src="https://bwipjs-api.metafloor.com/?bcid=code128&text=${code}" />
    <p>Obrigado pela preferência!</p>
    <p>Gerado automaticamente via Expo</p>
  </div>
</body>
</html>
  `;
};

// Função para imprimir
export const imprimirRecibo = async (dados: any) => {
  const html = gerarReciboHTML(dados);
  await window.electronAPI.ping(html);
};

// Função para gerar PDF e compartilhar
export const gerarPDFRecibo = async (dados: any) => {
  const html = gerarReciboHTML(dados);
  await window.electronAPI.ping(html);
  console.log("PDF criado em");
  // if (await Sharing.isAvailableAsync()) {
  //   await Sharing.shareAsync(uri);
  // } else {
  //   alert("Partilha não suportada neste dispositivo");
  // }
};