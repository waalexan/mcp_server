export const getCards = async () => {
    const url = "https://mata-sede.vercel.app";
    const res = await fetch(`${url}/api/v1/cards`);
    return res.json();
}