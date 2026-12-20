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
    'ijps': 'https://doi.org/10.18063/ijps.v5i2.1130',
    'cobicet': 'https://www.even3.com.br/anais/cobicet2026-628540/1640153-modelagem-de-dados-relacional-dos-microdados-do-sinasc-como-ferramenta-de-suporte-para-analise-de-indicadores/',
    'linkedin': 'https://www.linkedin.com/in/cbeluzo/',
    'ifch': 'https://docentes.dados.unicamp.br/perfil?docente=330089&nome_programa=&nome_unidade=INSTITUTO+DE+FILOSOFIA+E+CIENCIAS+HUMANAS&origem=unidades&sigla_unidade=IFCH',
    'sinasc_platform': 'https://laddem.nepo.unicamp.br:8890/',
    'sinasc_team': 'https://laddem.nepo.unicamp.br:8890/equipe',
    'sinasc_etl': 'https://github.com/fjmeneguini/TCC',
    'sami': 'https://plataformasami.com.br/',
    'sami_grant': 'https://gcgh.grandchallenges.org/grant/decision-making-support-platform-based-visual-analytics-and-machine-learning-subsidize-public',
    'malaria_grant': 'https://gcgh.grandchallenges.org/grant/data-science-applied-epidemiological-and-demographic-information-strategy-simulation-and',
    'malaria_ifsp': 'https://www.ifsp.edu.br/component/content/article/17-ultimas-noticias/4303-docentes-do-ifsp-participam-de-projeto-da-chamada-grand-challenges-brazil',
    'malaria_video': 'https://www.youtube.com/watch?v=El3yzPkaaB0',
    'malaria': 'https://malaria.nepo.unicamp.br/',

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
    "alap2022_profile": "https://chuva-inc.github.io/galoa-static-files/realm/alap/PROGRAMACION_ALAP%202022.pdf#page=38",
    "alap2022_profile_fulltext": "https://proceedings.science/proceedings/100294/_papers/153783/download/fulltext_file1/galoa-proceedings-alap-2022-maternal-and-assistance-profile-associated-with-neonatal-mortali.pdf#page=1",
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


# Projects are distinct from the selected scholarly output. SINASC items are
# descriptive workstreams, not unverified formal research-project titles.
PROJECT_CONTENT = {'pt': {'role': 'Professor · IFSP, Câmpus Campinas · Doutor em Demografia · Pesquisador colaborador no '
                'IFCH/Unicamp',
        'heading': 'Projetos e plataformas de pesquisa',
        'intro': 'Iniciativas de pesquisa e desenvolvimento em ciência de dados aplicada à demografia e à saúde '
                 'pública.',
        'projects': [('IFCH/Unicamp · NEPO/LADDEM · Pesquisador colaborador',
                      'Demografia da Saúde e Ciência de Dados: Estudos Avançados sobre Mortalidade Neonatal e '
                      'Prematuridade no Brasil com Big Data e Machine Learning',
                      'Plano trienal de colaboração científica sob coordenação da Profª. Drª. Luciana Correia '
                      'Alves. Abrange mortalidade neonatal, prematuridade e baixo peso ao nascer, com registros '
                      'administrativos de saúde, engenharia de dados e aprendizado de máquina. Vincula-se à linha '
                      'de pesquisa sobre fatores associados aos nascimentos prematuros e de baixo peso no Brasil, '
                      '2012–2022.',
                      [('ifch', 'Perfil institucional IFCH/Unicamp'), ('lattes', 'Currículo Lattes')],
                      []),
                     ('IFSP, Câmpus Campinas · Coordenação e orientação de pesquisa',
                      'Observatório de Nascidos Vivos (SINASC)',
                      'Plataforma de análise de dados públicos do SINASC/DATASUS, desenvolvida a partir de '
                      'trabalhos de pesquisa do IFSP. Reúne três frentes complementares de desenvolvimento e '
                      'investigação:',
                      [('sinasc_platform', 'Acessar o Observatório de Nascidos Vivos'),
                       ('sinasc_team', 'Equipe e coordenação'),
                       ('sinasc_etl', 'Repositório de modelagem de dados'),
                       ('cobicet', 'Trabalho em anais do CoBICET 2026')],
                      ['Engenharia e modelagem relacional dos microdados do SINASC, com ingestão, harmonização e '
                       'dados estruturados para pesquisa.',
                       'Consulta dos dados em linguagem natural (Fale com o SINASC), com uso de modelos de '
                       'linguagem para facilitar a exploração da base.',
                       'Análise de indicadores de saúde materno-infantil e investigação de métodos preditivos '
                       'para prematuridade e baixo peso ao nascer.']),
                     ('2018–2020 · IFSP e Unicamp · Co-investigador principal (Co-PI)',
                      'Plataforma SaMI',
                      'Projeto de apoio à decisão para políticas públicas de saúde gestacional, com visualização '
                      'de informações e aprendizado de máquina. Financiado pela Fundação Bill & Melinda Gates, '
                      'Ministério da Saúde e CNPq no âmbito do Grand Challenges Brazil.',
                      [('sami', 'Plataforma SaMI'), ('sami_grant', 'Registro do projeto Grand Challenges')],
                      []),
                     ('2020–2024 · Unicamp / NEPO · Co-investigador principal (Co-PI)',
                      'Projeto Malária',
                      'Ciência de dados aplicada a informações epidemiológicas e demográficas para simulação e '
                      'vigilância de casos de malária na Amazônia brasileira. Projeto financiado pela Fundação '
                      'Bill & Melinda Gates, Ministério da Saúde e CNPq. Em 18/04/2024, participei com a Profª. '
                      'Drª. Luciana Correia Alves de uma entrevista do IFCH/Unicamp, conduzida por Valério Paiva, '
                      'sobre o projeto e seus resultados.',
                      [('malaria', 'Plataforma Malária (endereço informado)'),
                       ('malaria_grant', 'Registro do projeto Grand Challenges'),
                       ('malaria_ifsp', 'Notícia institucional do IFSP'),
                       ('malaria_video', 'Assistir à entrevista: Malaria Project – VideoCast (IFCH/Unicamp)')],
                      [])],
        'ijps': ('2019 · International Journal of Population Studies · Artigo',
                 'Maternal characteristics and the risk of neonatal mortality in Brazil between 2006 and 2016',
                 'Estudo da associação entre características maternas e risco de mortalidade neonatal no Brasil, '
                 'baseado em registros de nascimentos e óbitos. Volume 5, número 2, páginas 24–33.'),
        'cobicet': ('2026 · VII CoBICET · Trabalho em anais',
                    'Modelagem de dados relacional dos microdados do SINASC como ferramenta de suporte para '
                    'análise de indicadores',
                    'Trabalho de Francisco Meneguini, Carlos Eduardo Beluzo e Luciana Correia Alves sobre '
                    'infraestrutura reprodutível de engenharia e modelagem de dados para indicadores de saúde.')},
 'en': {'role': 'Professor · IFSP, Campinas Campus · PhD in Demography · Collaborating researcher at IFCH/Unicamp',
        'heading': 'Research projects and platforms',
        'intro': 'Research and development initiatives in data science applied to demography and public health.',
        'projects': [('IFCH/Unicamp · NEPO/LADDEM · Collaborating researcher',
                      'Health demography and data science: advanced studies on neonatal mortality and prematurity '
                      'in Brazil using big data and machine learning',
                      'Three-year scientific collaboration plan coordinated by Prof. Dr. Luciana Correia Alves. '
                      'It focuses on neonatal mortality, prematurity and low birth weight using administrative '
                      'health records, data engineering and machine learning, in connection with research on '
                      'factors associated with preterm and low-birth-weight births in Brazil, 2012–2022. Plan '
                      'title translated from Portuguese.',
                      [('ifch', 'IFCH/Unicamp institutional profile'), ('lattes', 'Lattes CV')],
                      []),
                     ('IFSP, Campinas Campus · Research coordination and supervision',
                      'Live Birth Observatory (SINASC)',
                      'A public SINASC/DATASUS data analysis platform developed from research at IFSP. It brings '
                      'together three complementary areas of development and investigation:',
                      [('sinasc_platform', 'Open the Live Birth Observatory'),
                       ('sinasc_team', 'Team and coordination'),
                       ('sinasc_etl', 'Data modeling repository'),
                       ('cobicet', 'CoBICET 2026 proceedings paper')],
                      ['Engineering and relational modeling of SINASC microdata, including ingestion, '
                       'harmonization and structured research data.',
                       'Natural-language data queries (Talk to SINASC), using language models to facilitate data '
                       'exploration.',
                       'Analysis of maternal and child health indicators and research into predictive methods for '
                       'prematurity and low birth weight.']),
                     ('2018–2020 · IFSP and Unicamp · Co-principal investigator (Co-PI)',
                      'SaMI Platform',
                      'Decision-support project for maternal health public policies using information '
                      'visualization and machine learning. Funded by the Bill & Melinda Gates Foundation, '
                      'Brazil’s Ministry of Health and CNPq within Grand Challenges Brazil.',
                      [('sami', 'SaMI platform'), ('sami_grant', 'Grand Challenges project record')],
                      []),
                     ('2020–2024 · Unicamp / NEPO · Co-principal investigator (Co-PI)',
                      'Malaria Project',
                      'Data science applied to epidemiological and demographic information for malaria simulation '
                      'and surveillance in the Brazilian Amazon. Funded by the Bill & Melinda Gates Foundation, '
                      'Brazil’s Ministry of Health and CNPq. On April 18, 2024, I joined Prof. Dr. Luciana '
                      'Correia Alves in an IFCH/Unicamp interview conducted by Valério Paiva about the project '
                      'and its results.',
                      [('malaria', 'Malaria platform (provided address)'),
                       ('malaria_grant', 'Grand Challenges project record'),
                       ('malaria_ifsp', 'IFSP institutional news'),
                       ('malaria_video', 'Watch the interview: Malaria Project – VideoCast (IFCH/Unicamp)')],
                      [])],
        'ijps': ('2019 · International Journal of Population Studies · Journal article',
                 'Maternal characteristics and the risk of neonatal mortality in Brazil between 2006 and 2016',
                 'Study of the association between maternal characteristics and neonatal mortality risk in '
                 'Brazil, based on birth and death records. Volume 5, issue 2, pages 24–33.'),
        'cobicet': ('2026 · 7th CoBICET · Conference proceedings',
                    'Relational data modeling of SINASC microdata to support indicator analysis',
                    'Paper by Francisco Meneguini, Carlos Eduardo Beluzo and Luciana Correia Alves on '
                    'reproducible data engineering and modeling infrastructure for health indicators. Title '
                    'translated from Portuguese.')},
 'es': {'role': 'Profesor · IFSP, Campus Campinas · Doctor en Demografía · Investigador colaborador en '
                'IFCH/Unicamp',
        'heading': 'Proyectos y plataformas de investigación',
        'intro': 'Iniciativas de investigación y desarrollo en ciencia de datos aplicada a la demografía y la '
                 'salud pública.',
        'projects': [('IFCH/Unicamp · NEPO/LADDEM · Investigador colaborador',
                      'Demografía de la salud y ciencia de datos: estudios avanzados sobre mortalidad neonatal y '
                      'prematuridad en Brasil con big data y aprendizaje automático',
                      'Plan trienal de colaboración científica coordinado por la Prof. Dra. Luciana Correia '
                      'Alves. Aborda mortalidad neonatal, prematuridad y bajo peso al nacer mediante registros '
                      'administrativos de salud, ingeniería de datos y aprendizaje automático. Se vincula a la '
                      'investigación de los factores asociados a los nacimientos prematuros y de bajo peso en '
                      'Brasil, 2012–2022. Título del plan traducido del portugués.',
                      [('ifch', 'Perfil institucional IFCH/Unicamp'), ('lattes', 'Currículo Lattes')],
                      []),
                     ('IFSP, Campus Campinas · Coordinación y dirección de investigación',
                      'Observatorio de Nacidos Vivos (SINASC)',
                      'Plataforma de análisis de datos públicos del SINASC/DATASUS, desarrollada a partir de '
                      'trabajos de investigación del IFSP. Reúne tres líneas complementarias de desarrollo e '
                      'investigación:',
                      [('sinasc_platform', 'Acceder al Observatorio de Nacidos Vivos'),
                       ('sinasc_team', 'Equipo y coordinación'),
                       ('sinasc_etl', 'Repositorio de modelado de datos'),
                       ('cobicet', 'Trabajo en actas del CoBICET 2026')],
                      ['Ingeniería y modelado relacional de los microdatos del SINASC, con ingesta, armonización '
                       'y datos estructurados para la investigación.',
                       'Consultas de datos en lenguaje natural (Habla con el SINASC), mediante modelos de '
                       'lenguaje para facilitar la exploración de la base.',
                       'Análisis de indicadores de salud maternoinfantil e investigación de métodos predictivos '
                       'para prematuridad y bajo peso al nacer.']),
                     ('2018–2020 · IFSP y Unicamp · Coinvestigador principal (Co-PI)',
                      'Plataforma SaMI',
                      'Proyecto de apoyo a la toma de decisiones en políticas públicas de salud gestacional '
                      'mediante visualización de información y aprendizaje automático. Financiado por la '
                      'Fundación Bill & Melinda Gates, el Ministerio de Salud de Brasil y el CNPq en Grand '
                      'Challenges Brazil.',
                      [('sami', 'Plataforma SaMI'), ('sami_grant', 'Registro del proyecto Grand Challenges')],
                      []),
                     ('2020–2024 · Unicamp / NEPO · Coinvestigador principal (Co-PI)',
                      'Proyecto Malaria',
                      'Ciencia de datos aplicada a información epidemiológica y demográfica para la simulación y '
                      'vigilancia de casos de malaria en la Amazonía brasileña. Financiado por la Fundación Bill '
                      '& Melinda Gates, el Ministerio de Salud de Brasil y el CNPq. El 18/04/2024 participé con '
                      'la Prof. Dra. Luciana Correia Alves en una entrevista del IFCH/Unicamp, dirigida por '
                      'Valério Paiva, sobre el proyecto y sus resultados.',
                      [('malaria', 'Plataforma Malaria (dirección indicada)'),
                       ('malaria_grant', 'Registro del proyecto Grand Challenges'),
                       ('malaria_ifsp', 'Noticia institucional del IFSP'),
                       ('malaria_video', 'Ver la entrevista: Malaria Project – VideoCast (IFCH/Unicamp)')],
                      [])],
        'ijps': ('2019 · International Journal of Population Studies · Artículo',
                 'Maternal characteristics and the risk of neonatal mortality in Brazil between 2006 and 2016',
                 'Estudio de la asociación entre características maternas y riesgo de mortalidad neonatal en '
                 'Brasil, basado en registros de nacimientos y defunciones. Volumen 5, número 2, páginas 24–33.'),
        'cobicet': ('2026 · VII CoBICET · Trabajo en actas',
                    'Modelado relacional de los microdatos del SINASC como herramienta de apoyo al análisis de '
                    'indicadores',
                    'Trabajo de Francisco Meneguini, Carlos Eduardo Beluzo y Luciana Correia Alves sobre una '
                    'infraestructura reproducible de ingeniería y modelado de datos para indicadores de salud. '
                    'Título traducido del portugués.')}}

for lang, info in PROJECT_CONTENT.items():
    CONTENT[lang]["role"] = info["role"]
    CONTENT[lang]["links"].append(("linkedin", "LinkedIn"))
    CONTENT[lang]["works"].insert(0, ("ijps", *info["ijps"]))
    CONTENT[lang]["works"].insert(-2, ("cobicet", *info["cobicet"]))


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
    alap_note = {
        "pt": ("O título direciona ao programa oficial (página 38 do PDF).", "Texto completo nos anais (PDF; portal externo pode solicitar verificação)"),
        "en": ("The title links to the official programme (PDF page 38).", "Full text in the proceedings (PDF; external portal may require verification)"),
        "es": ("El título enlaza al programa oficial (página 38 del PDF).", "Texto completo en las actas (PDF; el portal externo puede solicitar verificación)"),
    }[lang]
    alap_extra = f'<p>{escape(alap_note[0])} {link(SOURCES["alap2022_profile_fulltext"], alap_note[1])}.</p>'
    work="".join(f'<li><div class="publication-info">{escape(meta)}</div><h3>{link(SOURCES[key], title)}</h3><p>{escape(desc)}</p>{alap_extra if key=="alap2022_profile" else ""}</li>\n' for key,meta,title,desc in c["works"])
    info = PROJECT_CONTENT[lang]
    projects = []
    for meta, title, desc, links, topics in info["projects"]:
        topic_html = ('<ul class="project-topics">' + "".join(f"<li>{escape(topic)}</li>" for topic in topics) + "</ul>") if topics else ""
        project_links = "".join(link(SOURCES[k], label) for k, label in links)
        projects.append(f'<article class="panel project-entry"><div class="publication-info">{escape(meta)}</div><h3>{escape(title)}</h3><p>{escape(desc)}</p>{topic_html}<div class="profile-links">{project_links}</div></article>')
    projects_html = "".join(projects)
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
<section class="section" aria-labelledby="projects-title"><h2 id="projects-title">{escape(info["heading"])}</h2><p class="muted">{escape(info["intro"])}</p><div class="project-stack">{projects_html}</div></section>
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
