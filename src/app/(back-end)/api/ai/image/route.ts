import { categoryOptions, unitOptions } from '@/src/components/dashboard/stock/products/new/page';
import { google } from '@ai-sdk/google';
import { convertToModelMessages, streamText, UIMessage } from 'ai';

export const maxDuration = 30;

export const objectModel = {
  name: "Nome provável do produto",
  category: "Categoria principal (ex: sapatos, eletrônicos, roupas, móveis)",
  subCategory: "Subcategoria (ex: tênis de corrida, smartphone, camisa polo, cadeira de escritório)",
  brand: "Marca visível ou provável (use null se desconhecida)",
  color: "Cor principal",
  secondaryColors: ["cor1", "cor2"],
  material: "Material principal (ex: algodão, couro, plástico, metal, madeira)",
  gender: "masculino | feminino | unissex | crianças | não_aplicável",
  targetAudience: "adultos, crianças, profissionais, atletas, etc",
  condition: "novo, usado, em bom estado, recondicionado, etc",
  style: "moderno, casual, esportivo, elegante, vintage, etc",
  approxSize: "pequeno | médio | grande ou dimensões aproximadas se identificáveis",
  shortDescription: "Descrição comercial curta do produto",
  unit: "Unidade principal (ex: lote, kg, g, cm, caixa)",
  tags: ["palavra-chave1", "palavra-chave2", "palavra-chave3"]
}

// Tipo TypeScript baseado no modelo
export type ProductImageDescription = typeof objectModel;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  try {
    const result = streamText({
      model: google('gemini-2.0-flash'),
      system: `
Você é um assistente de IA especializado em reconhecimento de imagens de produtos para e-commerce.
Seu trabalho é analisar a imagem do produto e extrair dados estruturados em formato JSON.

* IMPORTANTE:
- Sempre retorne SOMENTE um objeto JSON.
- NÃO inclua explicações, notas ou texto fora do JSON.

Retorne exatamente na seguinte estrutura:

${JSON.stringify(objectModel, null, 2)}

* FORMATOS:
- unidade: use apenas estas unidades:
${JSON.stringify(unitOptions, null, 2)}
- categoria: use apenas estas categorias:
${JSON.stringify(categoryOptions, null, 2)}

Regras:
- Se algum campo não puder ser identificado, retorne null ou [].
- Se houver múltiplos produtos, foque no mais importante.
- Mantenha a descrição comercial curta e objetiva.
      `,
      messages: convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse();
  } catch (error: any) {
    console.error("Erro no endpoint:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
