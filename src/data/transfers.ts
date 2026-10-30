import { l10n } from "@/lib/l10n";
import type { Transfer } from "@/types";

export const transfers: Transfer[] = [
  {
    id: "mercedes-e",
    vehicle: l10n(
      "Mercedes E-Class",
      "Mercedes E-Class",
      "Mercedes E-Class",
      "奔驰 E 级",
      "Mercedes Classe E",
      "Mercedes E-Klasse",
      "Mercedes Classe E",
      "Mercedes Clase E"
    ),
    seats: 3,
    priceUsd: 85,
    features: [
      l10n(
        "Meet & greet with name sign",
        "Հանդիպում ցուցանակով",
        "Встреча с табличкой",
        "举名牌迎宾",
        "Accueil avec pancarte nominative",
        "Empfang mit Namensschild",
        "Accoglienza con cartello nominativo",
        "Recibimiento con cartel con su nombre"
      ),
      l10n(
        "Bottled water & Wi-Fi",
        "Ջուր և Wi-Fi",
        "Вода и Wi-Fi",
        "瓶装水与 Wi-Fi",
        "Eau et Wi-Fi",
        "Wasser und WLAN",
        "Acqua e Wi-Fi",
        "Agua y Wi-Fi"
      ),
      l10n(
        "Flight tracking",
        "Թռիչքի հետևում",
        "Отслеживание рейса",
        "航班动态跟踪",
        "Suivi du vol",
        "Flugverfolgung",
        "Monitoraggio del volo",
        "Seguimiento del vuelo"
      ),
    ],
  },
  {
    id: "mercedes-v",
    vehicle: l10n(
      "Mercedes V-Class VIP",
      "Mercedes V-Class VIP",
      "Mercedes V-Class VIP",
      "奔驰 V 级 VIP",
      "Mercedes Classe V VIP",
      "Mercedes V-Klasse VIP",
      "Mercedes Classe V VIP",
      "Mercedes Clase V VIP"
    ),
    seats: 6,
    priceUsd: 140,
    features: [
      l10n(
        "Captain chairs, privacy glass",
        "Կապիտանական նստատեղեր",
        "Кресла капитана",
        "机长座椅与隐私玻璃",
        "Sièges captain et vitres privatives",
        "Kapitänssessel, Privacy-Glas",
        "Sedili captain e vetri privacy",
        "Asientos capitán y cristales de privacidad"
      ),
      l10n(
        "Child seats on request",
        "Մանկական նստատեղ",
        "Детские кресла",
        "可应要求提供儿童座椅",
        "Sièges enfants sur demande",
        "Kindersitze auf Wunsch",
        "Seggiolini su richiesta",
        "Sillas infantiles bajo petición"
      ),
      l10n(
        "Luggage assistance",
        "Ուղեբեռի օգնություն",
        "Помощь с багажом",
        "行李协助",
        "Aide aux bagages",
        "Hilfe beim Gepäck",
        "Assistenza bagagli",
        "Ayuda con el equipaje"
      ),
    ],
  },
  {
    id: "sprinter",
    vehicle: l10n(
      "Luxury Sprinter (Group)",
      "Luxury Sprinter (խումբ)",
      "Luxury Sprinter (группа)",
      "豪华 Sprinter（团体）",
      "Sprinter de luxe (groupe)",
      "Luxury Sprinter (Gruppe)",
      "Sprinter di lusso (gruppo)",
      "Sprinter de lujo (grupo)"
    ),
    seats: 12,
    priceUsd: 210,
    features: [
      l10n(
        "Airport to any hotel in Yerevan",
        "Օդանավակայանից ցանկացած հյուրանոց",
        "Из аэропорта в любой отель",
        "机场至埃里温任意酒店",
        "De l’aéroport à tout hôtel d’Erevan",
        "Vom Flughafen in jedes Hotel in Jerewan",
        "Dall’aeroporto a qualsiasi hotel di Yerevan",
        "Del aeropuerto a cualquier hotel de Ereván"
      ),
      l10n(
        "English / Russian speaking driver",
        "Անգլերեն / ռուսերեն",
        "Водитель EN / RU",
        "英语或俄语司机",
        "Chauffeur anglophone ou russophone",
        "Fahrer mit Englisch oder Russisch",
        "Autista di lingua inglese o russa",
        "Conductor que habla inglés o ruso"
      ),
      l10n(
        "24/7 dispatch",
        "24/7 դիսպետչեր",
        "Диспетчер 24/7",
        "全天候调度",
        "Régulation 24 h/24",
        "Disposition rund um die Uhr",
        "Centralino 24 ore su 24",
        "Despacho 24/7"
      ),
    ],
  },
];

export const heroSlides = [
  {
    image: "/images/hero-1.jpg",
    caption: l10n(
      "Highlands at first light",
      "Լեռնաշխարհը լուսաբացին",
      "Нагорье на рассвете",
      "晨光中的高地",
      "Hauts plateaux au premier jour",
      "Hochland im ersten Licht",
      "Altipiani alla prima luce",
      "Tierras altas al amanecer"
    ),
  },
  {
    image: "/images/hero-2.jpg",
    caption: l10n(
      "Cliffside monasteries",
      "Ժայռային վանքեր",
      "Монастыри на скалах",
      "崖壁上的修道院",
      "Monastères à flanc de falaise",
      "Klöster an der Felswand",
      "Monasteri sulla rupe",
      "Monasterios en el acantilado"
    ),
  },
  {
    image: "/images/hero-3.jpg",
    caption: l10n(
      "Lake Sevan at altitude",
      "Սևանա լիճ",
      "Озеро Севан",
      "高海拔的塞凡湖",
      "Le lac Sevan en altitude",
      "Der Sewansee in der Höhe",
      "Il lago Sevan in quota",
      "El lago Sevan en altura"
    ),
  },
  {
    image: "/images/hero-4.jpg",
    caption: l10n(
      "Five-star Yerevan nights",
      "Երևանի գիշերներ",
      "Ночи Еревана",
      "埃里温的五星夜晚",
      "Nuits cinq étoiles à Erevan",
      "Fünf-Sterne-Nächte in Jerewan",
      "Notti a cinque stelle a Yerevan",
      "Noches de cinco estrellas en Ereván"
    ),
  },
];
