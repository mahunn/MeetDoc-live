from retrieval.rare_disease_detector import (
    is_rare_disease_source
)


test_sources = [

    r"..\data\Medical data\Rare Diseases Big List.pdf",

    r"..\data\Medical data\Rare Diseases Small List.pdf",

    r"..\data\Medical data\Bronchitis.pdf",

    r"..\data\Medical data\Covid-19.pdf"

]


for source in test_sources:

    result = is_rare_disease_source(

        source

    )

    print(

        f"Source: {source}"

    )

    print(

        f"Rare Disease List: {result}"

    )

    print("-" * 50)