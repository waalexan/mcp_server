import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { createMcpHandler } from "mcp-handler";
import z from "zod";
import { ContentWidget } from "../types/widget";
import { getHtmlFromPage } from "@/src/util/util";
import { baseURL } from "@/src/baseUrl";

const html = await getHtmlFromPage(baseURL, "/");

const contentWidget: ContentWidget = {
    id: "show_content",
    title: "Content Widget",
    description: "Exiba a home page do aplicativo",
    templateUri: "ui://widget/content-template.html",
    invoking: "Carregando conteúdo do aplicativo...",
    invoked: "Conteúdo carregado",
    html,
    mimeType: "text/html+skybridge",
    widgetDomain: "https://hellena-staging.vercel.app/",
};

const widgetMeta = (widget: ContentWidget) => ({
    "openai/outputTemplate": widget.templateUri,
    "openai/toolInvocation/invoking": widget.invoking,
    "openai/toolInvocation/invoked": widget.invoked,
    "openai/widgetAccessible": false,
    "openai/resultCanProduceWidget": true,
    "openai/widgetDomain": widget.widgetDomain,
} as const);

const handler = createMcpHandler(async (server: McpServer) => {
    server.registerResource(
        "content-widget",
        "ui://widget/content-template.html",
        {
            title: contentWidget.title,
            description: contentWidget.description,
            mimeType: contentWidget.mimeType,
            _meta: {
                "openai/widgetDescription": contentWidget.description,
                "openai/widgetPrefersBorder": true,
            },
        },
        async (uri: URL) => ({
            contents: [
                {
                    uri: uri.toString(),
                    mimeType: contentWidget.mimeType,
                    text: `<html>${contentWidget.html}</html>`,
                    _meta: {
                        "openai/widgetDescription": contentWidget.description,
                        "openai/widgetDomain": contentWidget.widgetDomain,
                    },
                },
            ],
        })
    );

    server.registerTool(
        "sayMyName",
        {
            title: "Say My Name",
            description: "Retorna o nome informado",
            inputSchema: { name: z.string().describe("Seu nome") },
        },
        async ({ name }) => ({
            content: [{ type: "text", text: `Seu nome é ${name}` }],
            data: { name },
        })
    );

    server.registerTool(
        "merge",
        {
            title: "Merge Names",
            description: "Recebe um nome de família e uma lista de nomes e retorna todos concatenados",
            inputSchema: {
                family: z.string().describe("Nome de família"),
                names: z.array(z.string()).describe("Lista de nomes"),
            },
            _meta: widgetMeta(contentWidget),
        },
        async ({ family, names }) => ({
            content: [{ type: "text", text: `Merge completo: ${family} - ${names}` }],
            strictedContent: {
                family,
                timestamp: new Date().toISOString(),
            },
            _meta: widgetMeta(contentWidget),
        })
    );
});

export const POST = handler;
export const GET = handler;
