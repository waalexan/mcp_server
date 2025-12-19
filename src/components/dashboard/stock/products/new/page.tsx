"use client";

import { useMutation } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { cadastrarProduct } from "@/src/action/mutation/cadastrarProduct";
import { queryClient } from "@/src/providers/QueryClientProvider";
import { useEffect, useState } from "react";

/* shadcn/ui */
import { Button } from "@/src/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/src/components/ui/card";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Textarea } from "@/src/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/select";
import {
  X,
  ImageIcon,
  Package,
  DollarSign,
  Building2,
  AlertTriangle,
  Plus,
  Calendar,
  Hash,
  Scale,
  Archive,
  TrendingUp,
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  Loader2,
  Barcode,
  Trash
} from "lucide-react";
import ImageUploadPlugin from "@/src/components/layouts/ImageUpload"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/components/ui/alert-dialog"
import { Separator } from "@radix-ui/react-dropdown-menu";
import { useRouter } from "next/navigation";
import { OrganizationWithRelations } from "@/src/types/interfaces";
import Image from "next/image";
import { ProductImageDescription } from "@/src/app/(back-end)/api/ai/image/route";
// import { Separator } from "@/src/components/ui/separator";

export const unitOptions = [
  { value: "unidade", label: "Unidade (un)" },
  { value: "grade", label: "Grade (grade)" },
  { value: "copo", label: "Copo (copo)" },
  { value: "garrafa", label: "Garrafa (garrafa)" },
  { value: "kg", label: "Quilograma (kg)" },
  { value: "g", label: "Grama (g)" },
  { value: "l", label: "Litro (L)" },
  { value: "ml", label: "Mililitro (ml)" },
  { value: "m", label: "Metro (m)" },
  { value: "cm", label: "Centímetro (cm)" },
  { value: "m²", label: "Metro quadrado (m²)" },
  { value: "m³", label: "Metro cúbico (m³)" },
  { value: "caixa", label: "Caixa" },
  { value: "pacote", label: "Pacote" },
];

export const categoryOptions = [
  "Alimentação",
  "Bebidas",
  "Limpeza",
  "Higiene",
  "Eletrônicos",
  "Roupas",
  "Casa e Jardim",
  "Esporte",
  "Livros",
  "Outros"
];

// ------------------ SCHEMA ------------------
const formSchema = z.object({
  name: z.string().min(2, "O nome é obrigatório"),
  barcode: z.string().optional(),
  category: z.string().optional(),
  unit: z.string().min(1, "Unidade é obrigatória"),
  quantity: z.number().min(0, "Quantidade inválida"),
  description: z.string().optional(),
  warehouse: z.number().min(0, "Quantidade inválida"),
  quantityAlert: z.number().min(0, "Quantidade de alerta inválida"),
  unitsPerBox: z.number().min(1, "Unidades por caixa inválidas"),
  expirationDate: z.string().optional(),
  image: z.string().url("URL inválida").optional(),
  purchasePrice: z.number().min(0, "Preço de compra deve ser maior que 0"),
  prices: z.array(
    z.object({
      quantity: z.number().min(1, "Quantidade inválida"),
      price: z.number().min(0, "Preço inválido"),
    })
  ),
  supplier: z.object({
    name: z.string().min(2, "Fornecedor é obrigatório"),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    address: z.string().optional(),
  }),
});

type FormValues = z.infer<typeof formSchema>;

// ------------------ COMPONENTE ------------------
export default function NewProduct({ organization }: { organization: OrganizationWithRelations }) {
  const router = useRouter();
  const id = organization.id;

  const [descriptionAi, setDescriptionAI] = useState<ProductImageDescription | null>();
  const [claudenaryLinks, setClaudenaryLinks] = useState<string[] | null>();

  const [open, setOpen] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      barcode: "",
      category: "",
      unit: "unidade",
      quantity: 0,
      description: "",
      warehouse: 0,
      quantityAlert: 0,
      unitsPerBox: 24,
      expirationDate: "",
      image: "",
      purchasePrice: 0,
      prices: [{ quantity: 1, price: 0 }],
      supplier: {
        name: "",
        email: "",
        phone: "",
        address: "",
      },
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "prices",
  });

  useEffect(() => {
    if (descriptionAi) {
      console.log(descriptionAi)
      form.setValue("name", descriptionAi.name);
      form.setValue("category", descriptionAi.category);
      form.setValue("description", descriptionAi.shortDescription);
      form.setValue("unit", descriptionAi.unit);
    }
  }, [descriptionAi])

  useEffect(() => {
    if (claudenaryLinks) {
      form.setValue("image", claudenaryLinks[0]);
    }
  }, [claudenaryLinks])

  const removeImage = () => {
    setClaudenaryLinks(null)
    form.setValue("image", "");
  };
  const mutation = useMutation({
    mutationFn: cadastrarProduct,
    onSuccess: (req) => {
      toast.success("Produto cadastrado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      router.push(`/organization/${req.organizationId}/stock/products/${req.id}`);
    },
    onError: (error) => {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "string"
            ? error
            : JSON.stringify(error);
      toast.error(`Erro ao cadastrar produto: ${message}`);
    },
  });

  const onSubmit = (values: FormValues) => mutation.mutate({ ...values, organizationId: id } as any);

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mt-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-3 bg-orange-600 rounded-xl shadow-lg">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Novo Produto</h1>
            <p className=" mt-1">Cadastre um novo produto no sistema</p>
          </div>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid lg:grid-cols-3 gap-8">
          {/* --- COLUNA ESQUERDA - DADOS PRINCIPAIS --- */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informações Básicas */}
            <Card className="border bg-sidebar  backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">Informações Básicas</CardTitle>
                    <CardDescription>Dados principais do produto</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2 font-medium">
                      <Hash className="w-4 h-4" />
                      Nome do Produto *
                    </Label>
                    <Input
                      id="name"
                      {...form.register("name")}
                      placeholder="Digite o nome do produto"
                      className="h-11"
                    />
                    {form.formState.errors.name && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4" />
                        {form.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="barcode" className="flex items-center gap-2 font-medium">
                      <Barcode className="w-4 h-4" />
                      Código de Barras
                    </Label>
                    <Input
                      id="barcode"
                      {...form.register("barcode")}
                      placeholder="Código de barras do produto"
                      className="h-11"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 font-medium">
                      <Archive className="w-4 h-4" />
                      Categoria
                    </Label>
                    <Select onValueChange={(value) => form.setValue("category", value)}>
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        {categoryOptions.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="expirationDate" className="flex items-center gap-2 font-medium">
                      <Calendar className="w-4 h-4" />
                      Data de Validade
                    </Label>
                    <Input
                      id="expirationDate"
                      type="date"
                      {...form.register("expirationDate")}
                      className="h-11"
                    />
                  </div>
                </div>

                 <div className="grid md:grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2 font-medium">
                      <Hash className="w-4 h-4" />
                      Descrição *
                    </Label>
                    <Textarea
                      id="description"
                      {...form.register("description")}
                      placeholder="Digite informações sobre o producto"
                      className="h-11"
                    />
                    {form.formState.errors.name && (
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4" />
                        {form.formState.errors.name.message}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>


            {/* Estoque e Medidas */}
            <Card className="border bg-sidebar  backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <Scale className="w-5 h-5 " />
                  </div>
                  <div>
                    <CardTitle className="text-xl ">Estoque e Medidas</CardTitle>
                    <CardDescription>Configurações de quantidade e unidades</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 font-medium">
                      <Scale className="w-4 h-4" />
                      Unidade *
                    </Label>
                    <Select
                      onValueChange={(value) => form.setValue("unit", value)}
                      defaultValue="unidade"
                    >
                      <SelectTrigger className="h-11">
                        <SelectValue placeholder="Selecione a unidade" />
                      </SelectTrigger>
                      <SelectContent>
                        {unitOptions.map((unit) => (
                          <SelectItem key={unit.value} value={unit.value}>
                            {unit.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="warehouse" className="flex items-center gap-2 font-medium">
                      <Archive className="w-4 h-4" />
                      Quantidade em Stock
                    </Label>
                    <Input
                      id="warehouse"
                      type="number"
                      {...form.register("warehouse", { valueAsNumber: true })}
                      placeholder="0"
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity" className="flex items-center gap-2 font-medium">
                      <Archive className="w-4 h-4" />
                      Quantidade em exibição
                    </Label>
                    <Input
                      id="quantity"
                      type="number"
                      {...form.register("quantity", { valueAsNumber: true })}
                      placeholder="0"
                      className="h-11"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantityAlert" className="flex items-center gap-2 font-medium">
                      <AlertTriangle className="w-4 h-4" />
                      Alerta de Estoque
                    </Label>
                    <Input
                      id="quantityAlert"
                      type="number"
                      {...form.register("quantityAlert", { valueAsNumber: true })}
                      placeholder="0"
                      className="h-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="unitsPerBox" className="flex items-center gap-2 font-medium">
                    <Package className="w-4 h-4" />
                    Unidades por Caixa
                  </Label>
                  <Input
                    id="unitsPerBox"
                    type="number"
                    {...form.register("unitsPerBox", { valueAsNumber: true })}
                    placeholder="24"
                    className="h-11 max-w-xs"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Preços */}
            <Card className="border bg-sidebar  backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-xl ">Preços</CardTitle>
                    <CardDescription>Configure os preços de compra e venda</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="purchasePrice" className="flex items-center gap-2 font-medium">
                    <TrendingUp className="w-4 h-4" />
                    Preço de Compra *
                  </Label>
                  <Input
                    id="purchasePrice"
                    type="number"
                    step="0.01"
                    {...form.register("purchasePrice", { valueAsNumber: true })}
                    placeholder="0.00"
                    className="h-11 max-w-xs"
                  />
                </div>

                <Separator />

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="flex items-center gap-2 font-medium text-base">
                      <DollarSign className="w-4 h-4" />
                      Tabela de Preços de Venda
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ quantity: 1, price: 0 })}
                      className="flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar Preço
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {fields.map((field, index) => (
                      <div key={field.id} className="flex gap-2 rounded-lg">
                        <div className="flex-1">
                          <Label className="text-sm  mb-1 block">Quantidade Mínima</Label>
                          <Input
                            type="number"
                            {...form.register(`prices.${index}.quantity`, { valueAsNumber: true })}
                            placeholder="1"
                            className="h-10"
                          />
                        </div>
                        <div className="flex-1">
                          <Label className="text-sm  mb-1 block">Preço Unitário</Label>
                          <Input
                            type="number"
                            step="0.01"
                            {...form.register(`prices.${index}.price`, { valueAsNumber: true })}
                            placeholder="0.00"
                            className="h-10"
                          />
                        </div>
                        <div className="flex items-end">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => remove(index)}
                            className="h-10 w-10 text-red-600 hover:bg-red-50"
                            disabled={fields.length === 1}
                          >
                            <Trash className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* --- COLUNA DIREITA --- */}
          <div className="space-y-6">
            {/* Upload de Imagem */}
            <Card className="border bg-sidebar  backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <ImageIcon className="w-5 h-5 " />
                  </div>
                  <div>
                    <CardTitle className="text-xl ">Imagem</CardTitle>
                    <CardDescription>Adicione uma foto do produto</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <AlertDialog open={open} onOpenChange={setOpen}>
                  <AlertDialogTrigger className="btn" asChild>
                    {!claudenaryLinks ? (
                      <div className="border-2 border-dashed  rounded-xl p-8 text-center hover:border-gray-400 transition-colors">
                        <ImageIcon className="mx-auto mb-3 w-12 h-12 text-border" />
                        <p className=" font-medium mb-1 text-border">Nenhuma imagem selecionada</p>
                        <p className="text-gray-400 text-sm">PNG, JPG, GIF até 10MB</p>
                      </div>
                    ) : (
                      <div className="relative group border rounded-md">
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={removeImage}
                          className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                        <Image
                          width="400"
                          height="300"
                          src={form.watch('image') || "https://hellena-staging.vercel.app/box.webp"}
                          alt={form.watch('name') || "Imagem do produto"}
                          onLoadCapture={() => (
                            <div className="w-full h-full flex justify-center items-center">
                              <span>Carregando...</span>
                            </div>
                          )}
                          onError={(err) => (
                            <div className="w-full h-full flex justify-center items-center">
                              <span>{err.type}</span>
                            </div>
                          )}
                          className="rounded-xl object-cover w-full h-64 shadow-md"
                        />
                      </div>
                    )}
                  </AlertDialogTrigger>
                  <AlertDialogContent className="p-0 gap-0 contain-content">
                    <AlertDialogHeader className="p-6 m-0">
                      <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                      <AlertDialogDescription className="">
                        Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div>
                      <ImageUploadPlugin
                        onClaudenaryLinks={setClaudenaryLinks}
                        onDescriptionAI={setDescriptionAI}
                        aiAgent="/api/ai/image"
                        closeModal={() => setOpen(false)}
                      />
                    </div>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>

            {/* Fornecedor */}
            <Card className="border bg-sidebar  backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-xl ">Fornecedor</CardTitle>
                    <CardDescription>Dados do fornecedor do produto</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="supplier.name" className="flex items-center gap-2 font-medium">
                    <User className="w-4 h-4" />
                    Nome do Fornecedor *
                  </Label>
                  <Input
                    id="supplier.name"
                    {...form.register("supplier.name")}
                    placeholder="Nome da empresa"
                    className="h-11"
                  />
                  {form.formState.errors.supplier?.name && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertTriangle className="w-4 h-4" />
                      {form.formState.errors.supplier.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supplier.email" className="flex items-center gap-2 font-medium">
                    <Mail className="w-4 h-4" />
                    Email
                  </Label>
                  <Input
                    id="supplier.email"
                    type="email"
                    {...form.register("supplier.email")}
                    placeholder="email@fornecedor.com"
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supplier.phone" className="flex items-center gap-2 font-medium">
                    <Phone className="w-4 h-4" />
                    Telefone
                  </Label>
                  <Input
                    id="supplier.phone"
                    {...form.register("supplier.phone")}
                    placeholder="(+244) 123 456 789"
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supplier.address" className="flex items-center gap-2 font-medium">
                    <MapPin className="w-4 h-4" />
                    Endereço
                  </Label>
                  <Textarea
                    id="supplier.address"
                    {...form.register("supplier.address")}
                    placeholder="Endereço completo do fornecedor"
                    className="min-h-[80px] resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Botão de Salvar */}
            <Button
              type="submit"
              className="w-full h-12 text-white font-semibold shadow-lg 
             bg-gradient-to-r from-blue-600 to-blue-700 
             hover:from-blue-700 hover:to-blue-800 
             disabled:from-gray-400 disabled:to-gray-500 
             disabled:cursor-not-allowed 
             cursor-pointer
             transition-all duration-200"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" />
                  Salvar Produto
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}