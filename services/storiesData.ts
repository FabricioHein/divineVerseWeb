
import { Language } from '../types';

export interface Story {
    id: string;
    title: string;
    description: string;
    category: string;
    duration: string;
    imageUrl?: string;
    imageGradient: string;
    content: string;
    moral: string;
}

const BASE_STORIES: Record<Language, Omit<Story, 'id' | 'imageUrl'>[]> = {
    [Language.PT_BR]: [
        { title: 'A Criação do Mundo', description: 'Deus cria o universo, a terra e tudo o que nela há em sete dias.', category: 'Gênesis', duration: '5 min', imageGradient: 'from-blue-900 to-slate-900', content: 'No princípio criou Deus o céu e a terra...', moral: 'Deus é o criador soberano de todas as coisas.' },
        { title: 'O Jardim do Éden', description: 'Adão e Eva vivem no paraíso até que a tentação muda tudo.', category: 'Gênesis', duration: '6 min', imageGradient: 'from-green-600 to-emerald-900', content: 'E plantou o Senhor Deus um jardim no Éden...', moral: 'A obediência a Deus preserva a nossa comunhão com Ele.' },
        { title: 'Caim e Abel', description: 'A história dos dois primeiros irmãos e o primeiro conflito humano.', category: 'Gênesis', duration: '5 min', imageGradient: 'from-red-900 to-orange-900', content: 'Conheceu Adão a Eva, sua mulher, e ela concebeu e deu à luz a Caim...', moral: 'Devemos controlar nossos sentimentos e dar o nosso melhor para Deus.' },
        { title: 'A Torre de Babel', description: 'A humanidade tenta alcançar os céus e as línguas são confundidas.', category: 'Gênesis', duration: '4 min', imageGradient: 'from-amber-700 to-yellow-900', content: 'E era toda a terra de uma mesma língua e de uma mesma fala...', moral: 'A soberba precede a ruína; a humildade é o caminho da sabedoria.' },
        { title: 'O Chamado de Abraão', description: 'Abraão deixa sua terra por uma promessa divina.', category: 'Patriarcas', duration: '6 min', imageGradient: 'from-indigo-600 to-purple-900', content: 'Ora, o Senhor disse a Abrão: Sai-te da tua terra...', moral: 'A fé exige confiança total na direção de Deus, mesmo sem ver o destino.' },
        { title: 'Sodoma e Gomorra', description: 'O julgamento divino sobre as cidades do vale.', category: 'Patriarcas', duration: '7 min', imageGradient: 'from-red-600 to-orange-800', content: 'Disse mais o Senhor: Porquanto o clamor de Sodoma e Gomorra se tem multiplicado...', moral: 'Deus é justo em seus julgamentos e misericordioso com os justos.' },
        { title: 'O Sacrifício de Isaque', description: 'A maior prova de fé de Abraão.', category: 'Patriarcas', duration: '6 min', imageGradient: 'from-stone-600 to-stone-900', content: 'E aconteceu depois destas coisas, que provou Deus a Abraão...', moral: 'Deus proverá para aqueles que o obedecem incondicionalmente.' },
        { title: 'Jacó e Esaú', description: 'A disputa pela primogenitura e a bênção roubada.', category: 'Patriarcas', duration: '8 min', imageGradient: 'from-orange-600 to-red-900', content: 'E orou Isaque ao Senhor por sua mulher, porquanto era estéril...', moral: 'Não devemos trocar bênçãos eternas por prazeres momentâneos.' },
        { title: 'José do Egito', description: 'De escravo a governador: a jornada de José.', category: 'Patriarcas', duration: '10 min', imageGradient: 'from-yellow-600 to-amber-900', content: 'José, pois, sendo de dezessete anos, apascentava as ovelhas...', moral: 'O que os homens intentam para o mal, Deus transforma em bem.' },
        { title: 'O Nascimento de Moisés', description: 'Um bebê salvo das águas para libertar um povo.', category: 'Êxodo', duration: '6 min', imageGradient: 'from-blue-500 to-cyan-900', content: 'E foi um homem da casa de Levi e casou com uma filha de Levi...', moral: 'Deus preserva seus escolhidos desde o nascimento.' },
        { title: 'As 10 Pragas', description: 'O poder de Deus manifestado contra os deuses do Egito.', category: 'Êxodo', duration: '9 min', imageGradient: 'from-purple-900 to-slate-900', content: 'Disse o Senhor a Moisés: Vê que te constituí por Deus sobre Faraó...', moral: 'Não há quem possa resistir ao poder do Deus Vivo.' },
        { title: 'A Travessia do Mar Vermelho', description: 'O grande milagre da libertação de Israel.', category: 'Êxodo', duration: '7 min', imageGradient: 'from-blue-600 to-blue-900', content: 'Então Moisés estendeu a sua mão sobre o mar...', moral: 'Deus abre caminhos onde não há saída.' },
        { title: 'Davi e Golias', description: 'A fé vence o gigante.', category: 'Reis', duration: '5 min', imageGradient: 'from-amber-600 to-orange-900', content: 'Então disse Davi ao filisteu: Tu vens a mim com espada...', moral: 'A fé é maior que qualquer obstáculo.' },
        { title: 'Daniel na Cova', description: 'Fidelidade em meio à prova.', category: 'Profetas', duration: '6 min', imageGradient: 'from-emerald-600 to-green-900', content: 'O meu Deus enviou o seu anjo, e fechou a boca dos leões...', moral: 'Deus protege seus fiéis.' },
        { title: 'Jonas e a Baleia', description: 'A fuga e o arrependimento do profeta.', category: 'Profetas', duration: '5 min', imageGradient: 'from-teal-600 to-cyan-900', content: 'Levantou-se Jonas para fugir da face do Senhor...', moral: 'Não podemos fugir do chamado de Deus.' },
        { title: 'O Nascimento de Jesus', description: 'A chegada do Salvador.', category: 'Evangelhos', duration: '8 min', imageGradient: 'from-sky-600 to-blue-900', content: 'E aconteceu naqueles dias que saiu um decreto...', moral: 'O amor de Deus encarnou entre nós.' },
        { title: 'O Sermão da Montanha', description: 'Os ensinamentos do Reino.', category: 'Evangelhos', duration: '10 min', imageGradient: 'from-lime-600 to-green-900', content: 'Vendo Jesus a multidão, subiu ao monte...', moral: 'Bem-aventurados os limpos de coração.' },
        { title: 'A Parábola do Semeador', description: 'Como recebemos a Palavra.', category: 'Parábolas', duration: '4 min', imageGradient: 'from-amber-500 to-yellow-800', content: 'Eis que o semeador saiu a semear...', moral: 'Devemos ser terra fértil para a Palavra.' },
        { title: 'O Bom Samaritano', description: 'O verdadeiro amor ao próximo.', category: 'Parábolas', duration: '5 min', imageGradient: 'from-rose-600 to-red-900', content: 'Descia um homem de Jerusalém para Jericó...', moral: 'O amor ao próximo é a essência da lei.' },
        { title: 'A Crucificação', description: 'O sacrifício supremo.', category: 'Evangelhos', duration: '12 min', imageGradient: 'from-stone-800 to-black', content: 'E, levando ele as costas a sua cruz, saiu...', moral: 'Pelas suas pisaduras fomos sarados.' },
        { title: 'A Ressurreição', description: 'A vitória sobre a morte.', category: 'Evangelhos', duration: '7 min', imageGradient: 'from-yellow-400 to-amber-600', content: 'Mas o anjo, respondendo, disse às mulheres: Não tenhais medo...', moral: 'Ele vive e reina para sempre!' },
    ],
    [Language.EN]: [
        { title: 'Creation of the World', description: 'God creates the universe, text earth, and everything in it in seven days.', category: 'Genesis', duration: '5 min', imageGradient: 'from-blue-900 to-slate-900', content: 'In the beginning God created the heavens and the earth...', moral: 'God is the sovereign creator of all things.' },
        { title: 'The Garden of Eden', description: 'Adam and Eve live in paradise until temptation changes everything.', category: 'Genesis', duration: '6 min', imageGradient: 'from-green-600 to-emerald-900', content: 'Now the Lord God had planted a garden in the east, in Eden...', moral: 'Obedience to God preserves our communion with Him.' },
        { title: 'Cain and Abel', description: 'The story of the first two brothers and the first human conflict.', category: 'Genesis', duration: '5 min', imageGradient: 'from-red-900 to-orange-900', content: 'Adam made love to his wife Eve, and she became pregnant and gave birth to Cain...', moral: 'We must control our feelings and give our best to God.' },
        { title: 'The Tower of Babel', description: 'Humanity tries to reach the heavens and languages are confused.', category: 'Genesis', duration: '4 min', imageGradient: 'from-amber-700 to-yellow-900', content: 'Now the whole world had one language and a common speech...', moral: 'Pride precedes ruin; humility is the path to wisdom.' },
        { title: 'The Call of Abraham', description: 'Abraham leaves his land for a divine promise.', category: 'Patriarchs', duration: '6 min', imageGradient: 'from-indigo-600 to-purple-900', content: 'The Lord had said to Abram, "Go from your country..."', moral: 'Faith requires total trust in God\'s direction, even without seeing the destination.' },
        { title: 'Sodom and Gomorrah', description: 'Divine judgment on the cities of the valley.', category: 'Patriarchs', duration: '7 min', imageGradient: 'from-red-600 to-orange-800', content: 'Then the Lord said, "The outcry against Sodom and Gomorrah is so great..."', moral: 'God is just in His judgments and merciful to the righteous.' },
        { title: 'The Sacrifice of Isaac', description: 'Abraham\'s greatest test of faith.', category: 'Patriarchs', duration: '6 min', imageGradient: 'from-stone-600 to-stone-900', content: 'Some time later God tested Abraham...', moral: 'God will provide for those who obey Him unconditionally.' },
        { title: 'Jacob and Esau', description: 'The dispute for the birthright and the stolen blessing.', category: 'Patriarchs', duration: '8 min', imageGradient: 'from-orange-600 to-red-900', content: 'Isaac prayed to the Lord on behalf of his wife, because she was childless...', moral: 'We must not trade eternal blessings for momentary pleasures.' },
        { title: 'Joseph of Egypt', description: 'From slave to governor: Joseph\'s journey.', category: 'Patriarchs', duration: '10 min', imageGradient: 'from-yellow-600 to-amber-900', content: 'Joseph, a young man of seventeen, was tending the flocks...', moral: 'What men intend for evil, God transforms into good.' },
        { title: 'The Birth of Moses', description: 'A baby saved from the waters to liberate a people.', category: 'Exodus', duration: '6 min', imageGradient: 'from-blue-500 to-cyan-900', content: 'Now a man of the tribe of Levi married a Levite woman...', moral: 'God preserves His chosen ones from birth.' },
        { title: 'The 10 Plagues', description: 'God\'s power manifested against the gods of Egypt.', category: 'Exodus', duration: '9 min', imageGradient: 'from-purple-900 to-slate-900', content: 'Then the Lord said to Moses, "See, I have made you like God to Pharaoh..."', moral: 'No one can resist the power of the Living God.' },
        { title: 'Crossing the Red Sea', description: 'The great miracle of Israel\'s deliverance.', category: 'Exodus', duration: '7 min', imageGradient: 'from-blue-600 to-blue-900', content: 'Then Moses stretched out his hand over the sea...', moral: 'God opens ways where there is no way out.' },
        { title: 'David and Goliath', description: 'Faith conquers the giant.', category: 'Kings', duration: '5 min', imageGradient: 'from-amber-600 to-orange-900', content: 'David said to the Philistine, "You come against me with sword..."', moral: 'Faith is bigger than any obstacle.' },
        { title: 'Daniel in the Lions\' Den', description: 'Faithfulness amidst trial.', category: 'Prophets', duration: '6 min', imageGradient: 'from-emerald-600 to-green-900', content: 'My God sent his angel, and he shut the mouths of the lions...', moral: 'God protects His faithful.' },
        { title: 'Jonah and the Whale', description: 'The prophet\'s flight and repentance.', category: 'Prophets', duration: '5 min', imageGradient: 'from-teal-600 to-cyan-900', content: 'Jonah ran away from the Lord...', moral: 'We cannot flee from God\'s call.' },
        { title: 'The Birth of Jesus', description: 'The arrival of the Savior.', category: 'Gospels', duration: '8 min', imageGradient: 'from-sky-600 to-blue-900', content: 'In those days Caesar Augustus issued a decree...', moral: 'God\'s love incarnated among us.' },
        { title: 'The Sermon on the Mount', description: 'The teachings of the Kingdom.', category: 'Gospels', duration: '10 min', imageGradient: 'from-lime-600 to-green-900', content: 'Now when Jesus saw the crowds, he went up on a mountainside...', moral: 'Blessed are the pure in heart.' },
        { title: 'The Parable of the Sower', description: 'How we receive the Word.', category: 'Parables', duration: '4 min', imageGradient: 'from-amber-500 to-yellow-800', content: 'A farmer went out to sow his seed...', moral: 'We must be fertile soil for the Word.' },
        { title: 'The Good Samaritan', description: 'True love for one\'s neighbor.', category: 'Parables', duration: '5 min', imageGradient: 'from-rose-600 to-red-900', content: 'A man was going down from Jerusalem to Jericho...', moral: 'Love for one\'s neighbor is the essence of the law.' },
        { title: 'The Crucifixion', description: 'The supreme sacrifice.', category: 'Gospels', duration: '12 min', imageGradient: 'from-stone-800 to-black', content: 'Carrying his own cross, he went out...', moral: 'By his wounds we are healed.' },
        { title: 'The Resurrection', description: 'Victory over death.', category: 'Gospels', duration: '7 min', imageGradient: 'from-yellow-400 to-amber-600', content: 'The angel said to the women, "Do not be afraid..."', moral: 'He lives and reigns forever!' },
    ],
    [Language.ES]: [
        { title: 'La Creación del Mundo', description: 'Dios crea el universo, la tierra y todo lo que hay en ella en siete días.', category: 'Génesis', duration: '5 min', imageGradient: 'from-blue-900 to-slate-900', content: 'En el principio creó Dios los cielos y la tierra...', moral: 'Dios es el creador soberano de todas las cosas.' },
        { title: 'El Jardín del Edén', description: 'Adán y Eva viven en el paraíso hasta que la tentación lo cambia todo.', category: 'Génesis', duration: '6 min', imageGradient: 'from-green-600 to-emerald-900', content: 'Y Jehová Dios plantó un huerto en Edén...', moral: 'La obediencia a Dios preserva nuestra comunión con Él.' },
        { title: 'Caín y Abel', description: 'La historia de los dos primeros hermanos y el primer conflicto humano.', category: 'Génesis', duration: '5 min', imageGradient: 'from-red-900 to-orange-900', content: 'Conoció Adán a su mujer Eva, la cual concibió y dio a luz a Caín...', moral: 'Debemos controlar nuestros sentimientos y dar lo mejor a Dios.' },
        { title: 'La Torre de Babel', description: 'La humanidad intenta alcanzar los cielos y las lenguas son confundidas.', category: 'Génesis', duration: '4 min', imageGradient: 'from-amber-700 to-yellow-900', content: 'Tenía entonces toda la tierra una sola lengua y unas mismas palabras...', moral: 'La soberbia precede a la ruina; la humildad es el camino de la sabiduría.' },
        { title: 'El Llamado de Abraham', description: 'Abraham deja su tierra por una promesa divina.', category: 'Patriarcas', duration: '6 min', imageGradient: 'from-indigo-600 to-purple-900', content: 'Pero Jehová había dicho a Abram: Vete de tu tierra...', moral: 'La fe exige confianza total en la dirección de Dios, aun sin ver el destino.' },
        { title: 'Sodoma y Gomorra', description: 'El juicio divino sobre las ciudades del valle.', category: 'Patriarcas', duration: '7 min', imageGradient: 'from-red-600 to-orange-800', content: 'Entonces Jehová le dijo: Por cuanto el clamor contra Sodoma y Gomorra se aumenta...', moral: 'Dios es justo en sus juicios y misericordioso con los justos.' },
        { title: 'El Sacrificio de Isaac', description: 'La mayor prueba de fe de Abraham.', category: 'Patriarcas', duration: '6 min', imageGradient: 'from-stone-600 to-stone-900', content: 'Aconteció después de estas cosas, que probó Dios a Abraham...', moral: 'Dios proveerá para aquellos que le obedecen incondicionalmente.' },
        { title: 'Jacob y Esaú', description: 'La disputa por la primogenitura y la bendición robada.', category: 'Patriarcas', duration: '8 min', imageGradient: 'from-orange-600 to-red-900', content: 'Y oró Isaac a Jehová por su mujer, que era estéril...', moral: 'No debemos cambiar bendiciones eternas por placeres momentáneos.' },
        { title: 'José de Egipto', description: 'De esclavo a gobernador: la jornada de José.', category: 'Patriarcas', duration: '10 min', imageGradient: 'from-yellow-600 to-amber-900', content: 'Esta es la historia de la familia de Jacob: José, siendo de edad de diecisiete años...', moral: 'Lo que los hombres intentan para mal, Dios lo transforma en bien.' },
        { title: 'El Nacimiento de Moisés', description: 'Un bebé salvado de las aguas para libertar a un pueblo.', category: 'Éxodo', duration: '6 min', imageGradient: 'from-blue-500 to-cyan-900', content: 'Un varón de la familia de Leví fue y tomó por mujer a una hija de Leví...', moral: 'Dios preserva a sus escogidos desde el nacimiento.' },
        { title: 'Las 10 Plagas', description: 'El poder de Dios manifestado contra los dioses de Egipto.', category: 'Éxodo', duration: '9 min', imageGradient: 'from-purple-900 to-slate-900', content: 'Jehová dijo a Moisés: Mira, yo te he constituido dios para Faraón...', moral: 'No hay quien pueda resistir al poder del Dios Vivo.' },
        { title: 'El Cruce del Mar Rojo', description: 'El gran milagro de la liberación de Israel.', category: 'Éxodo', duration: '7 min', imageGradient: 'from-blue-600 to-blue-900', content: 'Y extendió Moisés su mano sobre el mar...', moral: 'Dios abre caminos donde no hay salida.' },
        { title: 'David y Goliat', description: 'La fe vence al gigante.', category: 'Reyes', duration: '5 min', imageGradient: 'from-amber-600 to-orange-900', content: 'Entonces dijo David al filisteo: Tú vienes a mí con espada...', moral: 'La fe es más grande que cualquier obstáculo.' },
        { title: 'Daniel en el Foso', description: 'Fidelidad en medio de la prueba.', category: 'Profetas', duration: '6 min', imageGradient: 'from-emerald-600 to-green-900', content: 'Mi Dios envió su ángel, el cual cerró la boca de los leones...', moral: 'Dios protege a sus fieles.' },
        { title: 'Jonás y la Ballena', description: 'La huida y el arrepentimiento del profeta.', category: 'Profetas', duration: '5 min', imageGradient: 'from-teal-600 to-cyan-900', content: 'Vino palabra de Jehová a Jonás... Y Jonás se levantó para huir...', moral: 'No podemos huir del llamado de Dios.' },
        { title: 'El Nacimiento de Jesús', description: 'La llegada del Salvador.', category: 'Evangelios', duration: '8 min', imageGradient: 'from-sky-600 to-blue-900', content: 'Aconteció en aquellos días, que se promulgó un edicto...', moral: 'El amor de Dios encarnó entre nosotros.' },
        { title: 'El Sermón del Monte', description: 'Las enseñanzas del Reino.', category: 'Evangelios', duration: '10 min', imageGradient: 'from-lime-600 to-green-900', content: 'Viendo la multitud, subió al monte...', moral: 'Bienaventurados los de limpio corazón.' },
        { title: 'La Parábola del Sembrador', description: 'Cómo recibimos la Palabra.', category: 'Parábolas', duration: '4 min', imageGradient: 'from-amber-500 to-yellow-800', content: 'He aquí, el sembrador salió a sembrar...', moral: 'Debemos ser tierra fértil para la Palabra.' },
        { title: 'El Buen Samaritano', description: 'El verdadero amor al prójimo.', category: 'Parábolas', duration: '5 min', imageGradient: 'from-rose-600 to-red-900', content: 'Un hombre descendía de Jerusalén a Jericó...', moral: 'El amor al prójimo es la esencia de la ley.' },
        { title: 'La Crucifixión', description: 'El sacrificio supremo.', category: 'Evangelios', duration: '12 min', imageGradient: 'from-stone-800 to-black', content: 'Y él, cargando su cruz, salió...', moral: 'Por sus llagas fuimos nosotros curados.' },
        { title: 'La Resurrección', description: 'La victoria sobre la muerte.', category: 'Evangelios', duration: '7 min', imageGradient: 'from-yellow-400 to-amber-600', content: 'Mas el ángel, respondiendo, dijo a las mujeres: No temáis...', moral: '¡Él vive y reina para siempre!' },
    ]
};

const generateExpandedStories = (lang: Language): Story[] => {
    const base = BASE_STORIES[lang] && BASE_STORIES[lang].length > 0 ? BASE_STORIES[lang] : BASE_STORIES[Language.PT_BR];

    const mappedBase = base.map((s, index) => ({
        ...s,
        id: `story-${index + 1}`,
        imageUrl: `https://image.pollinations.ai/prompt/bible%20scene%20${encodeURIComponent(s.title)}%20classical%20art%20renaissance%20oil%20painting%20dramatic%20lighting%20masterpiece%20detailed?width=1080&height=720&nologo=true`
    }));

    const extraStories: Story[] = [];
    const needed = 100 - mappedBase.length;

    for (let i = 0; i < needed; i++) {
        const num = i + 1;
        let title, cat, content, moral, query, desc;

        if (i < 30) {
            cat = lang === Language.PT_BR ? 'Salmos' : (lang === Language.ES ? 'Salmos' : 'Psalms');
            title = `${cat} ${num}`;
            if (lang === Language.PT_BR) {
                content = `O Senhor é o meu pastor... (Salmo ${num})`;
                moral = 'Louvor.';
                desc = 'Uma leitura de paz.';
            } else if (lang === Language.ES) {
                content = `Jehová es mi pastor... (Salmo ${num})`;
                moral = 'Alabanza.';
                desc = 'Una lectura de paz.';
            } else {
                content = `The Lord is my shepherd... (Psalm ${num})`;
                moral = 'Praise.';
                desc = 'A peaceful reading.';
            }
            query = 'majestic nature';

        } else if (i < 60) {
            cat = lang === Language.PT_BR ? 'Provérbios' : (lang === Language.ES ? 'Proverbios' : 'Proverbs');
            title = `${cat} ${num}`;
            if (lang === Language.PT_BR) {
                content = `O temor do Senhor... (Provérbio ${num})`;
                moral = 'Sabedoria.';
                desc = 'Sabedoria para hoje.';
            } else if (lang === Language.ES) {
                content = `El temor de Jehová... (Proverbio ${num})`;
                moral = 'Sabiduría.';
                desc = 'Sabiduría para hoy.';
            } else {
                content = `The fear of the Lord... (Proverb ${num})`;
                moral = 'Wisdom.';
                desc = 'Wisdom for today.';
            }
            query = 'ancient scroll';
        } else {
            cat = lang === Language.PT_BR ? 'Momentos de Paz' : (lang === Language.ES ? 'Momentos de Paz' : 'Peaceful Moments');
            title = `${cat} ${num - 60}`;
            if (lang === Language.PT_BR) {
                content = `Aquietai-vos... (Reflexão ${num})`;
                moral = 'Paz.';
                desc = 'Respire fundo.';
            } else if (lang === Language.ES) {
                content = `Estad quietos... (Reflexión ${num})`;
                moral = 'Paz.';
                desc = 'Respira profundo.';
            } else {
                content = `Be still... (Reflection ${num})`;
                moral = 'Peace.';
                desc = 'Breathe deep.';
            }
            query = 'peaceful lake';
        }

        extraStories.push({
            id: `extra-${i}`,
            title,
            description: desc,
            category: cat,
            duration: '2 min',
            imageGradient: 'from-slate-700 to-slate-900',
            imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(query)}%20${num}?width=1080&height=720&nologo=true`,
            content,
            moral
        });
    }

    return [...mappedBase, ...extraStories];
};

export const getStoriesForLanguage = (lang: Language): Story[] => {
    return generateExpandedStories(lang);
};
