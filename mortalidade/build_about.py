"""Generate the three static, localized About pages. No data files are read."""
from pathlib import Path
from html import escape
import argparse
import re

ROOT = Path(__file__).resolve().parent
BASE = "https://cbeluzo.github.io/mortalidade/"
PATHS = {"pt": "sobre.html", "en": "en/about.html", "es": "es/acerca.html"}
LANG = {"pt": "pt-BR", "en": "en", "es": "es"}
LANG_LABEL = {"pt": "Português", "en": "English", "es": "Español"}
SOURCES = {
    "lattes": "https://lattes.cnpq.br/0351306309236913",
    "orcid": "https://orcid.org/0000-0003-1760-5121",
    "github": "https://github.com/cbeluzo",
    "unicamp": "https://portal.dados.unicamp.br/perfil?docente=330089&nome_programa=&nome_unidade=&origem=&sigla_unidade=",
    "ifsp": "https://portal.cmp.ifsp.edu.br/index.php/educacao-basica/57-cursos/2272-especializacao-em-ciencia-de-dados",
    "nepo": "https://www.nepo.unicamp.br/ano/2024/",
    "spneodeath": "https://doi.org/10.1016/j.dib.2020.106093",
    "risk": "https://doi.org/10.1016/j.imu.2020.100398",
    "abep2022_course": "https://www.encontro2022.abep.org.br/conteudo/view?ID_CONTEUDO=1998",
    "alap2022_access": "https://proceedings.science/proceedings/alap-2022/paper/153890?lang=es",
    "alap2022_profile": "https://proceedings.science/alap-2022/trabalhos/maternal-and-assistance-profile-associated-with-neonatal-mortality-preventable-u?lang=es",
    "paa2023_profile": "https://higherlogicdownload.s3.amazonaws.com/POPULATIONASSOCIATION/b4300158-63a2-4507-94be-1bfed95d94b7/UploadedImages/PAA_2023/PAA2023Program_Final.pdf#page=98",
    "paa2025_factors": "https://higherlogicdownload.s3.amazonaws.com/POPULATIONASSOCIATION/3e04a602-09fe-49d8-93e4-1dd0069a7f14/UploadedFiles/5OPsevlrTli2bk84jFBs_PAA2025ProgramBook_Final.pdf#page=102",
    "alap": "https://proceedings.science/proceedings/alap-2026/paper/226626",
    "abep": "https://proceedings.science/proceedings/abep-2026/paper/227550",
    "repo": "https://github.com/cbeluzo/cbeluzo.github.io/tree/master/mortalidade",
    "method": "https://github.com/cbeluzo/cbeluzo.github.io/blob/master/mortalidade/TERRITORIAL_METHODOLOGY.md",
    "audit": "https://github.com/cbeluzo/cbeluzo.github.io/blob/master/mortalidade/territorial_release_audit.json",
}
# The prose is original, based on public academic records. Motivation is a draft
# editorial statement written for the author; no unsupported institutional endorsement.
CONTENT = {
    "pt": {
        "project": "Observatório da Mortalidade", "title": "Sobre o Observatório da Mortalidade",
        "about": "Sobre", "report": "Relatório", "nav": "Navegação do Observatório", "languages": "Idioma da página",
        "hero": "Ciência de Dados e Demografia a serviço da análise da mortalidade no Brasil. Uma iniciativa independente para tornar os registros públicos de saúde mais acessíveis, interpretáveis e reprodutíveis.",
        "author_heading": "Sobre o autor", "name": "Prof. Dr. Carlos Eduardo Beluzo",
        "role": "Professor e pesquisador · IFSP, Câmpus Campinas · Doutor em Demografia",
        "bio": [
            "Sou professor da área de Informática no Instituto Federal de São Paulo e tenho formação acadêmica que integra Computação, Engenharia e Demografia. Minha trajetória inclui mais de dez anos de experiência em desenvolvimento de software, arquitetura de sistemas, bancos de dados e soluções web, articulados à docência e à pesquisa.",
            "No doutorado em Demografia, desenvolvido junto ao Núcleo de Estudos de População Elza Berquó (NEPO/IFCH/Unicamp), investiguei fatores associados à mortalidade neonatal com técnicas de aprendizado de máquina aplicadas a registros administrativos brasileiros. Meu trabalho aproxima métodos computacionais de questões demográficas e epidemiológicas, especialmente em saúde materno-infantil.",
            "Entre meus interesses de estudo estão a engenharia e a curadoria de dados em saúde, a análise de desigualdades populacionais, os modelos estatísticos e de inteligência artificial, a avaliação preditiva e o desenvolvimento de ferramentas reprodutíveis para apoiar pesquisa e ensino."
        ],
        "qual": "Formação acadêmica", "degrees": [
            ("Doutorado em Demografia", "Unicamp · NEPO/IFCH · 2024"),
            ("Mestrado em Engenharia Mecânica", "USP · EESC"),
            ("Bacharelado em Informática", "USP · ICMC")
        ],
        "links": [("lattes","Currículo Lattes"),("orcid","ORCID"),("github","GitHub"),("unicamp","Perfil Unicamp"),("ifsp","Docência no IFSP")],
        "why": "Por que desenvolvi este Observatório?",
        "motivation": [
            "Os sistemas de informações sobre mortalidade e nascidos vivos são fontes essenciais para compreender a dinâmica demográfica e as condições de saúde da população brasileira. Embora as bases sejam públicas, transformar os registros em informações comparáveis exige conhecimento sobre estrutura dos arquivos, qualidade, codificação das causas, denominadores, procedimentos estatísticos e visualização.",
            "Desenvolvi o Observatório para reduzir essa barreira técnica e facilitar o acesso a análises que possam ser exploradas por pesquisadores, estudantes, profissionais de saúde, gestores públicos e pela sociedade. O objetivo é oferecer um ponto de partida transparente para investigação: não apenas apresentar números, mas permitir compreender como foram produzidos, quais fontes foram usadas e quais são suas limitações.",
            "A iniciativa integra minha experiência em computação aplicada e pesquisa demográfica. Busca promover a ciência aberta, a educação em dados e a construção de análises que possam ser verificadas, reproduzidas e aprimoradas pela comunidade científica."
        ],
        "research": "Pesquisa relacionada", "research_intro": "Produção selecionada em ordem cronológica: artigos de periódico, trabalhos em anais, apresentações em congressos, tese, minicurso e seminário.",
        "works": [
            ("spneodeath","2020 · Data in Brief · Artigo de dados","SPNeoDeath","Base de dados sobre nascimentos e óbitos neonatais no município de São Paulo entre 2012 e 2018, construída com informações demográficas e epidemiológicas do SIM e SINASC."),
            ("risk","2020 · Informatics in Medicine Unlocked · Artigo","Towards neonatal mortality risk classification","Investigação de métodos de aprendizado de máquina para classificar risco de mortalidade neonatal a partir de características neonatais, maternas e sociais."),
            ("abep2022_course","2022 · XXII Encontro Nacional da ABEP · Minicurso","Introdução à análise exploratória de dados de mortalidade no Brasil com Python","Minicurso ministrado com Natália Martins Arruda sobre exploração de registros do SIM com Python. Link para a programação oficial."),
            ("alap2022_access","2022 · X Congresso da ALAP · Trabalho em anais","Insights on neonatal mortality: differences between public and private health access at São Paulo city between 2012 and 2017","Análise das diferenças na mortalidade neonatal segundo acesso à assistência pública ou privada e idade materna em São Paulo."),
            ("alap2022_profile","2022 · X Congresso da ALAP · Trabalho em anais","Maternal and Assistance Profile Associated With Neonatal Mortality Preventable Underlying Causes of Death Using Machine Learning and Administrative Health Data","Estudo do perfil materno e assistencial associado a causas básicas evitáveis de óbitos neonatais, utilizando aprendizado de máquina e registros administrativos."),
            ("paa2023_profile","2023 · PAA Annual Meeting · Apresentação em congresso","Maternal and Assistance Profile Associated With Neonatal Mortality Preventable Underlying Causes of Death Using Machine Learning and Administrative Health Data","Contribuição sobre mortalidade neonatal evitável, também apresentada na ALAP 2022. Link para o programa oficial, sessão P07."),
            ("nepo","2024 · Unicamp / NEPO · Tese de doutorado","Aplicação de machine learning para análise dos determinantes de mortalidade neonatal entre o período de 2014 a 2015","Pesquisa de doutorado em Demografia, sob orientação da Profª. Drª. Luciana Correia Alves."),
            ("paa2025_factors","2025 · PAA Annual Meeting · Resumo expandido / apresentação","Using Machine Learning to Evaluate Neonatal Mortality Socioeconomic Factors","Estudo de fatores socioeconômicos associados à mortalidade neonatal mediante aprendizado de máquina. Link para o programa oficial, sessão P06."),
            ("lattes","2025 · Rede de Saúde e Mortalidade da ALAP · Seminário","Aplicação de machine learning na análise da mortalidade neonatal","II Seminário Virtual Regional de Pesquisa. Título com redação ajustada; atividade registrada no Currículo Lattes (link)."),
            ("alap","2026 · XII Congresso da ALAP · Trabalho em anais","Methodological innovations in predictive modeling of birth outcomes using Brazilian vital statistics data (2012–2024)","Estudo sobre estratégias de modelagem preditiva de desfechos neonatais e processamento reprodutível do SINASC."),
            ("abep","2026 · XXIV Encontro Nacional da ABEP · Trabalho em anais","Indicadores do risco neonatal a partir de registros administrativos de saúde","Análise de séries temporais de prematuridade e baixo peso ao nascer com abordagens estatísticas e aprendizado de máquina, baseada no SINASC de 2013–2023. Título abreviado.")
        ],
        "scope": "O que o Observatório oferece", "scope_text": "Consulta de causas básicas de morte e indicadores por grupos etários, ano e território, abrangendo Brasil, regiões e 27 UFs (2010–2025). Os dados provêm do SIM, SINASC e das projeções populacionais do IBGE. As taxas infantis e neonatais utilizam nascidos vivos; as demais taxas utilizam populações residentes compatíveis. 2025 é preliminar na edição utilizada.",
        "principles": [
            ("Transparência metodológica","Fontes identificadas, definições de indicadores, intervalos de confiança e critérios de tratamento de dados faltantes."),
            ("Reprodutibilidade","Código, documentação, hashes das fontes e exportação de agregados para conferência independente."),
            ("Uso responsável","Comparações descritivas, limites de interpretação explícitos e ausência de microdados individuais na publicação.")
        ],
        "independent": "O Observatório é uma iniciativa acadêmica independente. Não representa uma publicação institucional do IFSP, da Unicamp, do Ministério da Saúde ou do IBGE. Foi desenvolvido com assistência de inteligência artificial; a interpretação científica exige análise crítica dos métodos e das fontes.",
        "method": "Metodologia", "audit": "Auditoria da edição", "repo": "Código e documentação", "back": "Voltar ao relatório", "footer": "Elaboração: Carlos Eduardo Beluzo · Observatório da Mortalidade"
    },
    "en": {
        "project": "Mortality Observatory", "title": "About the Mortality Observatory",
        "about": "About", "report": "Report", "nav": "Observatory navigation", "languages": "Page language",
        "hero": "Data science and demography applied to the study of mortality in Brazil. An independent initiative to make public health records more accessible, interpretable and reproducible.",
        "author_heading": "About the author", "name": "Prof. Dr. Carlos Eduardo Beluzo",
        "role": "Professor and researcher · IFSP, Campinas Campus · PhD in Demography",
        "bio": [
            "I teach computing at the Federal Institute of São Paulo and my academic training brings together computing, engineering and demography. My professional background includes more than ten years of experience in software development, systems architecture, databases and web solutions, alongside teaching and research.",
            "During my PhD in Demography at the Elza Berquó Population Studies Center (NEPO/IFCH, University of Campinas), I investigated factors associated with neonatal mortality using machine learning techniques applied to Brazilian administrative records. My research brings computational methods to demographic and epidemiological questions, particularly maternal and child health.",
            "My research interests include health data engineering and curation, population inequalities, statistical and artificial intelligence models, predictive evaluation, and the development of reproducible tools to support research and education."
        ],
        "qual": "Academic qualifications", "degrees": [
            ("PhD in Demography", "University of Campinas · NEPO/IFCH · 2024"),
            ("Master's degree in Mechanical Engineering", "University of São Paulo · EESC"),
            ("Bachelor's degree in Informatics", "University of São Paulo · ICMC")
        ],
        "links": [("lattes","Lattes CV"),("orcid","ORCID"),("github","GitHub"),("unicamp","Unicamp profile"),("ifsp","IFSP faculty listing")],
        "why": "Why did I develop this Observatory?",
        "motivation": [
            "Mortality and live birth information systems are essential sources for understanding demographic change and health conditions in Brazil. Although the databases are public, converting records into comparable information requires knowledge of file structures, data quality, cause-of-death coding, denominators, statistical procedures and visualization.",
            "I developed the Observatory to reduce this technical barrier and facilitate access to analyses for researchers, students, health professionals, public managers and society. The goal is to provide a transparent starting point for scientific inquiry: not only to present figures, but also to explain how they were produced, which sources were used and what their limitations are.",
            "The initiative combines my experience in applied computing and demographic research. It seeks to promote open science, data literacy and analyses that can be checked, reproduced and improved by the scientific community."
        ],
        "research": "Related research", "research_intro": "Selected academic output in chronological order: journal articles, conference proceedings, conference presentations, a doctoral dissertation, a short course and a seminar.",
        "works": [
            ("spneodeath","2020 · Data in Brief · Data article","SPNeoDeath","A dataset on births and neonatal deaths in São Paulo from 2012 to 2018, derived from demographic and epidemiological information in SIM and SINASC."),
            ("risk","2020 · Informatics in Medicine Unlocked · Journal article","Towards neonatal mortality risk classification","An investigation of machine learning methods for neonatal mortality risk classification using neonatal, maternal and social characteristics."),
            ("abep2022_course","2022 · 22nd ABEP National Meeting · Short course","Introduction to exploratory analysis of mortality data in Brazil with Python","Short course taught with Natália Martins Arruda on exploring SIM records with Python. Title translated from Portuguese; link to the official schedule."),
            ("alap2022_access","2022 · 10th ALAP Congress · Conference proceedings","Insights on neonatal mortality: differences between public and private health access at São Paulo city between 2012 and 2017","Analysis of neonatal mortality differences by public or private healthcare access and maternal age in São Paulo."),
            ("alap2022_profile","2022 · 10th ALAP Congress · Conference proceedings","Maternal and Assistance Profile Associated With Neonatal Mortality Preventable Underlying Causes of Death Using Machine Learning and Administrative Health Data","Study of maternal and healthcare profiles associated with preventable underlying causes of neonatal deaths using machine learning and administrative records."),
            ("paa2023_profile","2023 · PAA Annual Meeting · Conference presentation","Maternal and Assistance Profile Associated With Neonatal Mortality Preventable Underlying Causes of Death Using Machine Learning and Administrative Health Data","Contribution on preventable neonatal mortality also presented at ALAP 2022. Link to the official program, session P07."),
            ("nepo","2024 · University of Campinas / NEPO · Doctoral dissertation","Applying machine learning to the determinants of neonatal mortality in 2014–2015","Doctoral research in Demography, supervised by Prof. Dr. Luciana Correia Alves. Title translated from Portuguese."),
            ("paa2025_factors","2025 · PAA Annual Meeting · Extended abstract / presentation","Using Machine Learning to Evaluate Neonatal Mortality Socioeconomic Factors","Study of socioeconomic factors associated with neonatal mortality using machine learning. Link to the official program, session P06."),
            ("lattes","2025 · ALAP Health and Mortality Network · Seminar","Application of machine learning to neonatal mortality analysis","Second Regional Virtual Research Seminar. Title adapted and translated from Portuguese; activity recorded in the Lattes CV (link)."),
            ("alap","2026 · 12th ALAP Congress · Conference proceedings","Methodological innovations in predictive modeling of birth outcomes using Brazilian vital statistics data (2012–2024)","Research on predictive modeling of neonatal outcomes and reproducible processing of SINASC records."),
            ("abep","2026 · 24th ABEP National Meeting · Conference proceedings","Neonatal risk indicators from administrative health records","Time-series analysis of prematurity and low birth weight using statistical and machine learning approaches, based on SINASC data for 2013–2023. Title translated and abbreviated.")
        ],
        "scope": "What the Observatory offers", "scope_text": "Explore underlying causes of death and indicators by age group, year and territory, covering Brazil, its regions and 27 federative units (2010–2025). Sources are SIM, SINASC and IBGE population projections. Infant and neonatal rates use live births; other rates use corresponding resident populations. The 2025 edition used here is preliminary.",
        "principles": [
            ("Methodological transparency","Identified sources, indicator definitions, confidence intervals and explicit procedures for missing data."),
            ("Reproducibility","Code, documentation, source hashes and aggregate exports for independent verification."),
            ("Responsible use","Descriptive comparisons, explicit interpretive limitations and no individual-level microdata in the published resource.")
        ],
        "independent": "The Observatory is an independent academic initiative. It is not an institutional publication of IFSP, the University of Campinas, Brazil's Ministry of Health or IBGE. It was developed with artificial intelligence assistance; scientific interpretation requires critical evaluation of methods and sources.",
        "method": "Methodology", "audit": "Release audit", "repo": "Code and documentation", "back": "Back to the report", "footer": "Created by Carlos Eduardo Beluzo · Mortality Observatory"
    },
    "es": {
        "project": "Observatorio de la Mortalidad", "title": "Acerca del Observatorio de la Mortalidad",
        "about": "Acerca de", "report": "Informe", "nav": "Navegación del Observatorio", "languages": "Idioma de la página",
        "hero": "Ciencia de datos y demografía aplicadas al análisis de la mortalidad en Brasil. Una iniciativa independiente para facilitar el acceso, la interpretación y la reproducción de los registros públicos de salud.",
        "author_heading": "Acerca del autor", "name": "Prof. Dr. Carlos Eduardo Beluzo",
        "role": "Profesor e investigador · IFSP, Campus Campinas · Doctor en Demografía",
        "bio": [
            "Soy profesor del área de informática en el Instituto Federal de São Paulo y mi formación académica integra informática, ingeniería y demografía. Mi trayectoria incluye más de diez años de experiencia en desarrollo de software, arquitectura de sistemas, bases de datos y soluciones web, junto con la docencia y la investigación.",
            "Durante mi doctorado en Demografía en el Núcleo de Estudios de Población Elza Berquó (NEPO/IFCH, Universidad Estatal de Campinas), investigué factores asociados con la mortalidad neonatal mediante técnicas de aprendizaje automático aplicadas a registros administrativos brasileños. Mi investigación acerca los métodos computacionales a cuestiones demográficas y epidemiológicas, especialmente de salud maternoinfantil.",
            "Mis intereses de estudio incluyen la ingeniería y curación de datos de salud, las desigualdades poblacionales, los modelos estadísticos y de inteligencia artificial, la evaluación predictiva y el desarrollo de herramientas reproducibles para la investigación y la enseñanza."
        ],
        "qual": "Formación académica", "degrees": [
            ("Doctorado en Demografía", "Unicamp · NEPO/IFCH · 2024"),
            ("Maestría en Ingeniería Mecánica", "Universidad de São Paulo · EESC"),
            ("Licenciatura en Informática", "Universidad de São Paulo · ICMC")
        ],
        "links": [("lattes","Currículo Lattes"),("orcid","ORCID"),("github","GitHub"),("unicamp","Perfil Unicamp"),("ifsp","Docencia en IFSP")],
        "why": "¿Por qué desarrollé este Observatorio?",
        "motivation": [
            "Los sistemas de información sobre mortalidad y nacidos vivos son fuentes esenciales para comprender la dinámica demográfica y las condiciones de salud de la población brasileña. Aunque las bases son públicas, transformar los registros en información comparable exige conocimientos sobre la estructura de los archivos, calidad de los datos, codificación de las causas, denominadores, procedimientos estadísticos y visualización.",
            "Desarrollé el Observatorio para reducir esta barrera técnica y facilitar el acceso a análisis para investigadores, estudiantes, profesionales de la salud, gestores públicos y la sociedad. El objetivo es ofrecer un punto de partida transparente para la investigación: no solo presentar cifras, sino explicar cómo se produjeron, qué fuentes se utilizaron y cuáles son sus limitaciones.",
            "La iniciativa integra mi experiencia en informática aplicada e investigación demográfica. Busca promover la ciencia abierta, la educación en datos y el desarrollo de análisis que la comunidad científica pueda verificar, reproducir y mejorar."
        ],
        "research": "Investigación relacionada", "research_intro": "Producción seleccionada en orden cronológico: artículos de revista, trabajos en actas, presentaciones en congresos, tesis doctoral, minicurso y seminario.",
        "works": [
            ("spneodeath","2020 · Data in Brief · Artículo de datos","SPNeoDeath","Conjunto de datos sobre nacimientos y defunciones neonatales en São Paulo de 2012 a 2018, elaborado a partir de información demográfica y epidemiológica del SIM y SINASC."),
            ("risk","2020 · Informatics in Medicine Unlocked · Artículo","Towards neonatal mortality risk classification","Investigación de métodos de aprendizaje automático para clasificar el riesgo de mortalidad neonatal a partir de características neonatales, maternas y sociales."),
            ("abep2022_course","2022 · XXII Encuentro Nacional de la ABEP · Minicurso","Introducción al análisis exploratorio de datos de mortalidad en Brasil con Python","Minicurso impartido con Natália Martins Arruda sobre la exploración de registros del SIM con Python. Título traducido del portugués; enlace al programa oficial."),
            ("alap2022_access","2022 · X Congreso de la ALAP · Trabajo en actas","Insights on neonatal mortality: differences between public and private health access at São Paulo city between 2012 and 2017","Análisis de diferencias en la mortalidad neonatal según el acceso a la atención pública o privada y la edad materna en São Paulo."),
            ("alap2022_profile","2022 · X Congreso de la ALAP · Trabajo en actas","Maternal and Assistance Profile Associated With Neonatal Mortality Preventable Underlying Causes of Death Using Machine Learning and Administrative Health Data","Estudio del perfil materno y asistencial asociado a causas básicas evitables de defunciones neonatales mediante aprendizaje automático y registros administrativos."),
            ("paa2023_profile","2023 · PAA Annual Meeting · Presentación en congreso","Maternal and Assistance Profile Associated With Neonatal Mortality Preventable Underlying Causes of Death Using Machine Learning and Administrative Health Data","Contribución sobre mortalidad neonatal evitable también presentada en la ALAP 2022. Enlace al programa oficial, sesión P07."),
            ("nepo","2024 · Unicamp / NEPO · Tesis doctoral","Aplicación del aprendizaje automático al análisis de los determinantes de la mortalidad neonatal en 2014–2015","Investigación doctoral en Demografía dirigida por la Prof. Dra. Luciana Correia Alves. Título traducido del portugués."),
            ("paa2025_factors","2025 · PAA Annual Meeting · Resumen ampliado / presentación","Using Machine Learning to Evaluate Neonatal Mortality Socioeconomic Factors","Estudio de factores socioeconómicos asociados a la mortalidad neonatal mediante aprendizaje automático. Enlace al programa oficial, sesión P06."),
            ("lattes","2025 · Red de Salud y Mortalidad de la ALAP · Seminario","Aplicación del aprendizaje automático al análisis de la mortalidad neonatal","II Seminario Virtual Regional de Investigación. Título adaptado y traducido del portugués; actividad registrada en el Currículo Lattes (enlace)."),
            ("alap","2026 · XII Congreso de la ALAP · Trabajo en actas","Methodological innovations in predictive modeling of birth outcomes using Brazilian vital statistics data (2012–2024)","Estudio sobre estrategias de modelización predictiva de resultados neonatales y procesamiento reproducible del SINASC."),
            ("abep","2026 · XXIV Encuentro Nacional de la ABEP · Trabajo en actas","Indicadores de riesgo neonatal a partir de registros administrativos de salud","Análisis de series temporales de prematuridad y bajo peso al nacer mediante enfoques estadísticos y aprendizaje automático, basado en el SINASC de 2013–2023. Título traducido y abreviado.")
        ],
        "scope": "Qué ofrece el Observatorio", "scope_text": "Consulta de causas básicas de defunción e indicadores por grupo de edad, año y territorio, con cobertura de Brasil, regiones y 27 unidades federativas (2010–2025). Las fuentes son SIM, SINASC y las proyecciones poblacionales del IBGE. Las tasas infantiles y neonatales utilizan nacidos vivos; las demás tasas utilizan poblaciones residentes correspondientes. La edición de 2025 utilizada es preliminar.",
        "principles": [
            ("Transparencia metodológica","Fuentes identificadas, definiciones de indicadores, intervalos de confianza y procedimientos explícitos para datos faltantes."),
            ("Reproducibilidad","Código, documentación, hashes de las fuentes y exportación de agregados para verificación independiente."),
            ("Uso responsable","Comparaciones descriptivas, limitaciones interpretativas explícitas y ausencia de microdatos individuales en la publicación.")
        ],
        "independent": "El Observatorio es una iniciativa académica independiente. No constituye una publicación institucional del IFSP, Unicamp, el Ministerio de Salud de Brasil ni el IBGE. Se desarrolló con asistencia de inteligencia artificial; la interpretación científica requiere una evaluación crítica de los métodos y las fuentes.",
        "method": "Metodología", "audit": "Auditoría de la edición", "repo": "Código y documentación", "back": "Volver al informe", "footer": "Elaboración: Carlos Eduardo Beluzo · Observatorio de la Mortalidad"
    }
}


def link(url, label, context=False, cls="", current=False):
    return f'<a href="{escape(url)}"'+(f' data-context-href="{escape(url)}"' if context else "")+(f' class="{escape(cls)}"' if cls else "")+(' aria-current="page"' if current else '')+f'>{escape(label)}</a>'


def paragraphs(items):
    return "".join(f"<p>{escape(p)}</p>\n" for p in items)


def render(lang):
    c=CONTENT[lang]; prefix="" if lang=="pt" else "../"
    own=Path(PATHS[lang]).name
    cite_page="cite.html" if lang=="en" else "citar.html"
    cite_label={"pt":"Como citar","en":"How to cite","es":"Cómo citar"}[lang]
    flags=dict(re.findall(r'id="lang(Pt|En|Es)"[^>]*>(<svg[^>]*>.*?</svg>)', (ROOT / "index.html").read_text(), re.S))
    assert len(flags)==3
    nav_flags=[]
    for l in PATHS:
        target=prefix+PATHS[l] if l!=lang else own
        nav_flags.append(f'<a href="{target}" data-context-href="{target}" hreflang="{LANG[l]}" lang="{LANG[l]}" title="{LANG_LABEL[l]}" aria-label="{LANG_LABEL[l]}"'+(' aria-current="page"' if l==lang else '')+f'>{flags[l.title()]}<span>{l.upper()}</span></a>')
    alternates="\n".join(f'<link rel="alternate" hreflang="{LANG[l]}" href="{BASE}{PATHS[l]}">' for l in PATHS)
    degrees="".join(f'<div><dt>{escape(n)}</dt><dd>{escape(d)}</dd></div>' for n,d in c["degrees"])
    work="".join(f'<li><div class="publication-info">{escape(meta)}</div><h3>{link(SOURCES[key], title)}</h3><p>{escape(desc)}</p></li>\n' for key,meta,title,desc in c["works"])
    principles="".join(f'<article class="panel"><h3>{escape(title)}</h3><p>{escape(desc)}</p></article>' for title,desc in c["principles"])
    profile_links="".join(link(SOURCES[k],v) for k,v in c["links"])
    return f'''<!doctype html>
<html lang="{LANG[lang]}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{escape(c["hero"])}">
<title>{escape(c["title"])}</title>
<link rel="canonical" href="{BASE}{PATHS[lang]}">
{alternates}
<link rel="alternate" hreflang="x-default" href="{BASE}{PATHS["pt"]}">
<link rel="stylesheet" href="{prefix}project.css">
</head><body class="editorial">
<header class="top"><div class="shell">
<a class="brand" href="index.html" data-context-href="index.html">cbeluzo.github.io <strong>/ mortalidade</strong></a>
<nav id="projectNav" aria-label="{escape(c["nav"])}">{link("index.html",c["report"],True)}{link(own,c["about"],True,current=True)}{link(cite_page,cite_label,True)}{link("inicio.html",{"pt":"Início","en":"Home","es":"Inicio"}[lang],True)}</nav>
<div class="language-selection" role="navigation" aria-label="{escape(c["languages"])}">{''.join(nav_flags)}</div>
</div></header>
<main>
<header class="editorial-hero"><div class="shell">
<h1>{escape(c["title"])}</h1><p>{escape(c["hero"])}</p>
</div></header>
<div class="shell editorial-content">
<section class="section" aria-labelledby="author-title">
<h2 id="author-title">{escape(c["author_heading"])}</h2>
<div class="profile-grid">
<article class="panel"><h3 class="person-name">{escape(c["name"])}</h3><p class="person-role">{escape(c["role"])}</p>
{paragraphs(c["bio"])}
<div class="profile-links">{profile_links}</div>
</article>
<aside class="panel"><h3>{escape(c["qual"])}</h3><dl class="qualifications">{degrees}</dl></aside>
</div></section>
<section class="section" aria-labelledby="why-title"><h2 id="why-title">{escape(c["why"])}</h2><article class="panel">{paragraphs(c["motivation"])}</article></section>
<section class="section" aria-labelledby="research-title"><h2 id="research-title">{escape(c["research"])}</h2><p class="muted">{escape(c["research_intro"])}</p><article class="panel"><ul class="research-list">{work}</ul></article></section>
<section class="section" aria-labelledby="scope-title"><h2 id="scope-title">{escape(c["scope"])}</h2><p>{escape(c["scope_text"])}</p>
<div class="principles">{principles}</div><p class="note">{escape(c["independent"])}</p>
<div class="actions">{link("index.html",c["back"],True,"btn primary")}{link(SOURCES["method"],c["method"],cls="btn")}{link(SOURCES["audit"],c["audit"],cls="btn")}{link(SOURCES["repo"],c["repo"],cls="btn")}</div>
</section></div></main>
<footer class="footer"><div class="shell"><span>{escape(c["footer"])}</span>{link("index.html",c["back"],True)}</div></footer>
<script src="{prefix}project_navigation.js"></script>
</body></html>
'''


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--verify",action="store_true")
    args=p.parse_args()
    for lang,file in PATHS.items():
        path=ROOT/file;raw=render(lang).encode()
        if args.verify:
            if path.read_bytes()!=raw: raise ValueError(f"Generated page differs: {file}")
        else:path.write_bytes(raw)
        print(lang,file,len(raw))


if __name__=="__main__":
    main()
