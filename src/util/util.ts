export const getHtmlFromPage = async (url: string, path: string): Promise<string> => {
    const response = await fetch(`${url}${path}`);
    return await response.text();
};